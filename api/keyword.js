// 카카오톡 챗봇(오픈빌더) 스킬: 네이버 키워드 검색량 조회
//
// 필요한 Vercel 환경변수 (Vercel 대시보드 → Settings → Environment Variables)
//   NAVER_AD_API_KEY      네이버 검색광고 API 액세스라이선스
//   NAVER_AD_SECRET_KEY   네이버 검색광고 API 비밀키
//   NAVER_AD_CUSTOMER_ID  네이버 검색광고 CUSTOMER_ID
//   KAKAO_SKILL_TOKEN     (선택) 아무 문자열. 정하면 스킬 URL 끝에 ?token=같은값 을 붙여야만 응답함
//
// 카카오 스킬 URL: https://vocode-site.vercel.app/api/keyword?token=KAKAO_SKILL_TOKEN값

const crypto = require("crypto");

const CONSULT_LINK = "https://pf.kakao.com/_PxhTPn/chat";
const SITE_LINK = "https://vmcode.app/books.html";
const TOOLS_LINK = "https://vmcode.app/tools.html";
const PREFIXES = ["검색량", "키워드", "조회"];

// 사용자가 보낸 문장에서 조회할 키워드만 꺼냅니다.
function extractKeyword(utterance) {
  let text = String(utterance || "").trim();
  for (const p of PREFIXES) {
    if (text.startsWith(p)) text = text.slice(p.length);
  }
  text = text.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  return text.slice(0, 30);
}

// 네이버 API는 "< 10" 같은 문자열을 줄 때가 있어 숫자로 바꿉니다.
function toCount(v) {
  if (typeof v === "number") return v;
  const s = String(v || "");
  if (s.includes("<")) return 5;
  const n = parseInt(s.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}
function fmt(v) {
  if (typeof v === "string" && v.includes("<")) return "10 미만";
  return toCount(v).toLocaleString("ko-KR");
}

function sign(timestamp, method, uri, secret) {
  return crypto.createHmac("sha256", secret).update(`${timestamp}.${method}.${uri}`).digest("base64");
}

async function fetchKeywords(keyword, env, fetchImpl) {
  const uri = "/keywordstool";
  const ts = String(Date.now());
  const hint = keyword.replace(/\s/g, ""); // 네이버 API는 공백이 있는 키워드를 받지 않습니다
  const url = `https://api.searchad.naver.com${uri}?hintKeywords=${encodeURIComponent(hint)}&showDetail=1`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500); // 카카오 스킬 제한 5초 안에 답하기 위해
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      signal: ctrl.signal,
      headers: {
        "X-Timestamp": ts,
        "X-API-KEY": env.NAVER_AD_API_KEY,
        "X-Customer": String(env.NAVER_AD_CUSTOMER_ID),
        "X-Signature": sign(ts, "GET", uri, env.NAVER_AD_SECRET_KEY),
      },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`naver ${res.status} ${detail.slice(0, 300)}`);
    }
    const data = await res.json();
    return { hint, list: Array.isArray(data.keywordList) ? data.keywordList : [] };
  } finally {
    clearTimeout(timer);
  }
}

function buildAnswer(keyword, hint, list) {
  const main = list.find((k) => String(k.relKeyword).replace(/\s/g, "") === hint);
  // 입력한 단어(예: "필라테스", "강남")가 들어간 연관 키워드를 먼저 보여줍니다.
  const tokens = keyword.split(" ").filter((t) => t.length >= 2);
  const ranked = list
    .filter((k) => k !== main)
    .map((k) => ({ ...k, total: toCount(k.monthlyPcQcCnt) + toCount(k.monthlyMobileQcCnt) }))
    .sort((a, b) => b.total - a.total);
  const close = ranked.filter((k) => tokens.some((t) => String(k.relKeyword).includes(t)));
  const related = [...close, ...ranked.filter((k) => !close.includes(k))].slice(0, 5);

  const lines = [];
  if (main) {
    const total = toCount(main.monthlyPcQcCnt) + toCount(main.monthlyMobileQcCnt);
    lines.push(`🔎 "${keyword}" 월간 검색량`);
    lines.push(`· 모바일 ${fmt(main.monthlyMobileQcCnt)}`);
    lines.push(`· PC ${fmt(main.monthlyPcQcCnt)}`);
    lines.push(`· 합계 약 ${total.toLocaleString("ko-KR")}`);
    if (main.compIdx) lines.push(`· 광고 경쟁 정도: ${main.compIdx}`);
  } else {
    lines.push(`🔎 "${keyword}"는 검색량이 아주 적거나 집계되지 않는 키워드예요.`);
  }
  if (related.length) {
    lines.push("");
    lines.push("함께 많이 찾는 키워드");
    related.forEach((k, i) => lines.push(`${i + 1}. ${k.relKeyword} (${k.total.toLocaleString("ko-KR")})`));
  }
  lines.push("");
  lines.push("※ 네이버 검색광고 키워드 도구 기준 최근 30일 수치입니다.");
  return lines.join("\n");
}

function kakaoReply(text, withButtons = true) {
  const out = { version: "2.0", template: { outputs: [{ simpleText: { text } }] } };
  if (withButtons) {
    out.template.outputs.push({
      textCard: {
        title: "우리 업체에 맞는 대표키워드 5개, 골라드릴까요?",
        description: "업종과 지역을 알려주시면 함께 봐 드립니다.",
        buttons: [
          { action: "webLink", label: "1:1 상담 신청", webLinkUrl: CONSULT_LINK },
          { action: "webLink", label: "무료 자료실", webLinkUrl: SITE_LINK },
          { action: "webLink", label: "무료 도구", webLinkUrl: TOOLS_LINK },
        ],
      },
    });
    out.template.quickReplies = [
      { action: "message", label: "다른 키워드 조회", messageText: "검색량" },
    ];
  }
  return out;
}

async function handle(body, env, fetchImpl) {
  // 챗봇 블록의 파라미터(keyword)로 받은 값이 있으면 그걸 쓰고, 없으면 사용자가 보낸 문장을 씁니다.
  const param = body && body.action && body.action.params && body.action.params.keyword;
  const utterance = param || (body && body.userRequest && body.userRequest.utterance);
  const keyword = extractKeyword(utterance);
  if (!keyword) {
    return kakaoReply("조회할 키워드를 보내주세요.\n예: 검색량 강남 필라테스", false);
  }
  if (!env.NAVER_AD_API_KEY || !env.NAVER_AD_SECRET_KEY || !env.NAVER_AD_CUSTOMER_ID) {
    return kakaoReply("지금은 검색량 조회를 준비 중이에요. 잠시 뒤 다시 시도해 주세요.", false);
  }
  try {
    const { hint, list } = await fetchKeywords(keyword, env, fetchImpl);
    return kakaoReply(buildAnswer(keyword, hint, list));
  } catch (e) {
    console.error("keyword lookup failed:", e && e.message);
    return kakaoReply("검색량을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.", false);
  }
}

module.exports = async (req, res) => {
  const env = process.env;
  if (env.KAKAO_SKILL_TOKEN && req.query.token !== env.KAKAO_SKILL_TOKEN) {
    res.status(403).json({ error: "forbidden" });
    return;
  }
  if (req.method !== "POST") {
    res.status(200).json({ ok: true, usage: "POST a Kakao i OpenBuilder skill payload" });
    return;
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  res.status(200).json(await handle(body, env, fetch));
};

module.exports._test = { extractKeyword, buildAnswer, handle, sign };
