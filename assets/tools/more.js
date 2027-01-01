// 블로그 글쓰기, 플레이스와 키워드 도구
// ---------- 같이 쓰는 것 ----------
// 여러 파일을 ZIP 하나로 묶기 (압축 없이 담기만 한다)
const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
async function zip(files) {
  const parts = [], index = [], bytes = (...list) => { const b = new Uint8Array(list.reduce((s, [size]) => s + size, 0)), v = new DataView(b.buffer); let at = 0; for (const [size, value] of list) { size === 2 ? v.setUint16(at, value, true) : v.setUint32(at, value, true); at += size; } return b; };
  const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5, day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
  let at = 0;
  for (const f of files) {
    const data = new Uint8Array(await f.arrayBuffer()), name = new TextEncoder().encode(f.name);
    let crc = 0xffffffff; for (const x of data) crc = crcTable[(crc ^ x) & 255] ^ (crc >>> 8); crc = (crc ^ 0xffffffff) >>> 0;
    const info = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, crc], [4, data.length], [4, data.length], [2, name.length], [2, 0]]; // 0x800 = 한글 이름
    parts.push(bytes([4, 0x04034b50], ...info), name, data);
    index.push(bytes([4, 0x02014b50], [2, 20], ...info, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), name);
    at += 30 + name.length + data.length;
  }
  const size = index.reduce((s, b) => s + b.length, 0);
  return new File([...parts, ...index, bytes([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0])], 'photos.zip', { type: 'application/zip' });
}
const kb = n => n > 1e6 ? `${(n / 1048576).toFixed(1)}MB` : `${num(n / 1024)}KB`;
const phone = () => matchMedia('(pointer: coarse)').matches && !!navigator.canShare;
const saveMany = '<div data-done hidden><button class="go" data-zip>한 번에 내려받기</button><button class="go" data-share hidden>폰 사진첩에 저장하기</button><p class="hint" data-how></p></div>';
function readySave(root, get) {
  const q = s => root.querySelector(s);
  q('[data-share]').hidden = !phone();
  q('[data-how]').textContent = phone() ? '사진첩에 넣으면 폰에 따라 이름이 바뀔 수 있어요, 이름이 중요하면 한 번에 내려받기를 쓰세요' : '여러 장은 압축 파일(ZIP) 하나로 받아요, 풀면 순서대로 들어 있어요';
  q('[data-zip]').onclick = async () => {
    const files = get(), f = files.length > 1 ? await zip(files) : files[0], a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove();
  };
  q('[data-share]').onclick = () => save(get());
}
// 사진 여러 장 읽기. 못 여는 사진은 빼고 알려준다
async function eachPhoto(list, work) {
  const bad = [];
  for (const [i, f] of list.entries()) {
    let img;
    try { img = await readImage(f); await work(img, f, i); } catch { bad.push(f.name); }
    if (img) URL.revokeObjectURL(img.src);
  }
  if (bad.length) toast(`못 연 사진 ${bad.length}장은 뺐어요, 아이폰 HEIC 사진이면 아이폰이나 사파리에서 열어주세요`);
}
const FONT = '"Wanted Sans Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const many = 'accept="image/*" multiple';

// ---------- 블로그 글쓰기 ----------
add({
  id: 'ai', icon: 'magic-wand', name: '글 주문서 만들기', desc: '챗GPT에 붙여넣으면 글 한 편이 나오는 주문서',
  html: `<div class="cols"><div class="box">${seg('aiKind', '어떤 글이에요?', [['visit', '방문 후기'], ['shop', '내 가게 소개'], ['info', '정보 글'], ['insta', '인스타 글'], ['reels', '릴스 대본'], ['tube', '유튜브 제목, 설명']])}
    <label for="aiKey">검색어나 주제</label><input id="aiKey" placeholder="서현역 오리고기" maxlength="40">
    <label for="aiMemo">메모</label><textarea id="aiMemo" placeholder="직접 겪은 것만 짧게 적어주세요&#10;토요일 저녁 6시, 20분 기다림&#10;훈제오리 한 마리, 겉이 바삭함&#10;주차는 건물 뒤 3대"></textarea>
    <div data-photo><label for="aiPhoto">사진 수</label><input id="aiPhoto" type="number" inputmode="numeric" min="0" max="50" value="10"></div>
    ${seg('aiTone', '말투', [['해요체로 친구에게 말하듯', '편하게'], ['해요체로 차분하고 친절하게', '친절하게'], ['습니다체로 믿음직하게', '정중하게']])}</div>
    <div class="box"><p class="lb">글 주문서</p><p class="out" data-out style="max-height:420px;overflow:auto"></p><button class="go" data-go>주문서 복사하기</button>
    <p class="lb">복사했으면 여기에 붙여넣으세요</p><div class="seg"><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">챗GPT</a><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">클로드</a><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">제미나이</a></div>
    <p class="hint">나온 글은 사실이 맞는지 읽고, 내 말로 고친 다음 올려주세요</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    const HUMAN = `[꼭 지킬 것]
- 메모에 없는 가격, 영업시간, 주소, 숫자, 경험은 지어내지 않는다. 글에 꼭 필요한데 메모에 없으면 [확인 필요]라고 적는다
- "오늘은 ~를 소개합니다", "결론적으로", "다양한", "놀라운" 같은 뻔한 말은 쓰지 않는다
- 형용사를 늘어놓지 않고 메모에 있는 장면과 숫자로 쓴다
- 같은 말끝을 반복하지 않고, 짧은 문장과 긴 문장을 섞는다`;
    const blog = (what, n) => `네이버 블로그에 올릴 ${what} 한 편을 써줘.

[글 모양]
- 제목 3개. 검색어는 제목 앞쪽에 한 번만
- 첫 문장은 읽던 사람이 멈출 만한 장면이나 질문으로, 25자 안팎
- 검색어는 첫 두 문장 안에 한 번, 본문 전체에 5번에서 7번. 억지로 넣지 않는다
- 소제목 4개에서 6개, 줄 앞에 ■ 를 붙인다
- 한 문장은 40자 안팎, 한 문단은 1문장에서 3문장. 폰으로 읽기 쉽게
${n ? `- 사진 ${n}장이 들어갈 자리에 (사진 1: 어떤 사진) 이렇게 순서대로 적는다\n` : ''}- 맨 끝에 태그 10개`;
    const KIND = {
      visit: n => blog('직접 다녀온 방문 후기', n), info: n => blog('궁금한 것을 풀어주는 정보 글', n),
      shop: n => blog('가게 사장이 직접 쓰는 가게 소개 글', n) + '\n- 자랑보다 처음 오는 손님이 궁금해할 것부터. 메뉴, 찾아오는 길, 주차, 예약 방법',
      insta: () => `인스타그램 피드에 올릴 글을 3가지로 써줘.\n\n[글 모양]\n- 첫 줄은 20자 안팎, 이 줄만 보고도 더 보기를 누르고 싶게\n- 본문은 짧은 문장으로 5줄에서 8줄\n- 끝에는 댓글로 답하기 쉬운 질문 하나\n- 해시태그는 5개`,
      reels: () => `30초짜리 릴스 대본을 2가지로 써줘.\n\n[글 모양]\n- 표로 정리한다. 칸은 시간, 화면에 보일 것, 말할 것, 자막\n- 첫 3초에 결과나 궁금한 것부터 보여준다. 인사하지 않는다\n- 말할 것은 전부 합쳐 150자 안팎\n- 마지막 3초에는 저장하거나 댓글을 달 이유를 하나만 말한다`,
      tube: () => `유튜브 영상의 제목과 설명을 써줘.\n\n[글 모양]\n- 제목 10개, 40자 안쪽. 검색어를 앞쪽에. 영상에 없는 내용으로 낚지 않는다\n- 썸네일에 넣을 짧은 글자 5개, 10자 안쪽. 제목과 다른 말로\n- 설명은 첫 두 줄에 영상 핵심, 그 아래 자세한 내용\n- 해시태그 3개`,
    };
    const draw = () => {
      const kind = picked(root, 'aiKind'), key = q('#aiKey').value.trim(), memo = q('#aiMemo').value.trim();
      q('[data-photo]').hidden = !['visit', 'info', 'shop'].includes(kind);
      q('[data-out]').textContent = `${KIND[kind](Math.min(50, Math.round(val(q('#aiPhoto')))))}\n\n${HUMAN}\n- 말투는 ${picked(root, 'aiTone')}\n\n[검색어나 주제]\n${key || '(적으면 들어가요)'}\n\n[메모]\n${memo || '(적으면 들어가요)'}`;
    };
    root.addEventListener('input', draw); draw();
    const ready = () => q('#aiKey').value.trim() && q('#aiMemo').value.trim() || toast('검색어와 메모를 먼저 적어주세요');
    q('[data-go]').onclick = () => ready() && copy(q('[data-out]').textContent);
  },
});

add({
  id: 'blog', icon: 'article', name: '글자 수, 키워드 세기', desc: '몇 자인지, 검색어가 몇 번 나오는지 세요',
  html: `<div class="cols"><div class="box"><label for="blKey">검색어</label><input id="blKey" placeholder="서현역 오리고기" maxlength="40">
    <label for="blTitle">제목</label><input id="blTitle" maxlength="200"><label for="blText">본문</label><textarea id="blText" style="height:300px" placeholder="쓴 글을 여기에 붙여넣으세요"></textarea></div>
    <div class="box"><span class="big" data-n>0자</span><div data-facts></div><div data-list></div>
    <p class="hint">네이버가 정한 합격 기준은 공개된 게 없어요, 여기 나오는 말은 읽기 편한 글을 위한 추천이에요</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), flat = s => s.replace(/\s/g, '').toLowerCase();
    const draw = () => {
      const s = q('#blText').value, title = q('#blTitle').value.trim(), key = q('#blKey').value.trim(), k = flat(key), n = letters(s.replace(/\s/g, ''));
      const hits = k ? flat(s).split(k).length - 1 : 0, long = Math.max(0, ...s.split(/\n+/).map(p => letters(p)));
      q('[data-n]').textContent = `${num(n)}자`;
      q('[data-facts]').innerHTML = facts([['띄어쓰기까지 세면', `${num(letters(s.replace(/\n/g, '')))}자`], ['제목', `${letters(title)}자`], ['본문 속 검색어', k ? `${hits}번` : '검색어를 입력해 주세요'], ['가장 긴 문단', `${num(long)}자`], ['읽는 시간', n ? `약 ${Math.max(1, Math.round(n / 500))}분` : '0분']]);
      const list = [];
      if (k && title) { const at = flat(title).indexOf(k); list.push(at < 0 ? ['', '제목에 검색어가 없어요'] : at > 10 ? ['tip', '제목에서 검색어가 뒤쪽에 있어요, 앞으로 옮겨보세요'] : ['ok', '제목 앞쪽에 검색어가 있어요']); }
      if (k && n) {
        list.push(!hits ? ['', '본문에 검색어가 한 번도 없어요'] : hits * 1000 / n > 10 ? ['', '검색어가 너무 자주 나와요, 읽는 사람이 어색해해요'] : ['ok', `검색어가 ${hits}번 들어갔어요`]);
        if (hits && !flat(s).slice(0, 150).includes(k)) list.push(['tip', '검색어가 늦게 나와요, 첫 문단에 한 번 써보세요']);
      }
      if (n) list.push(long > 200 ? ['tip', '긴 문단이 있어요, 폰에서 읽기 쉽게 나눠보세요'] : ['ok', '문단 길이가 폰에서 읽기 좋아요']);
      q('[data-list]').innerHTML = todo(list);
    };
    root.addEventListener('input', draw); draw();
  },
});

add({
  id: 'rename', icon: 'images', name: '사진 이름 한 번에 바꾸기', desc: '이름, 용량, 위치 정보까지 한 번에 정리해요',
  html: `<div class="cols"><div class="box">${upload('rnFile', '사진 여러 장 넣기', '50장까지', many)}
    <label for="rnName">새 이름</label><input id="rnName" value="사진" maxlength="60" autocomplete="off"><p class="hint" data-ex></p>
    ${seg('rnOrder', '번호 순서', [['pick', '넣은 순서'], ['name', '이름 순서'], ['time', '날짜 순서']])}
    ${seg('rnSize', '크기', [['0', '원본 그대로'], ['1600', '적당히', '긴 쪽 1600'], ['966', '가볍게', '긴 쪽 966']], 1)}
    ${seg('rnType', '형식', [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']])}</div>
    <div class="box"><p class="say" data-say>사진을 넣으면 바뀐 이름이 나와요</p>${todo([['ok', '사진에 숨은 촬영 위치와 기기 정보는 지워서 저장해요']])}${saveMany}<div class="lines" data-rows style="margin-top:20px"></div></div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    let list = [], files = [], turn = 0, wait;
    const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    const base = () => q('#rnName').value.replace(/[\\/:*?"<>|\x00-\x1f]/g, '').trim().replace(/\s+/g, '_') || '사진';
    const nameOf = (i, type) => `${base()}_${String(i + 1).padStart(2, '0')}.${EXT[type]}`;
    const example = () => { const t = picked(root, 'rnType'); q('[data-ex]').textContent = `${nameOf(0, t)}, ${nameOf(1, t)} 이렇게 바뀌어요`; };
    const draw = async () => {
      example();
      if (!list.length) return;
      const my = ++turn, type = picked(root, 'rnType'), max = +picked(root, 'rnSize'), how = picked(root, 'rnOrder'), next = [], rows = [];
      const sorted = [...list];
      if (how === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko', { numeric: true }));
      if (how === 'time') sorted.sort((a, b) => a.lastModified - b.lastModified);
      q('[data-done]').hidden = true;
      await eachPhoto(sorted, async (img, f) => {
        if (my !== turn) return;
        const w = img.naturalWidth, h = img.naturalHeight, s = max ? Math.min(1, max / Math.max(w, h)) : 1, cv = canvas(Math.round(w * s), Math.round(h * s)), c = cv.getContext('2d');
        if (type === 'image/jpeg') { c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); }
        c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, cv.width, cv.height);
        let out = await toFile(cv, 'x', type);
        const real = EXT[out.type] ? out.type : type; // 사파리는 WebP로 못 바꾸면 PNG를 준다
        next.push(new File([out], nameOf(next.length, real), { type: real })); rows.push([f, next.at(-1)]);
        cv.width = 0; q('[data-say]').textContent = `${sorted.length}장 중 ${next.length}장째 바꾸는 중이에요`;
      });
      if (my !== turn || !next.length) return;
      files = next;
      const sum = l => l.reduce((s, f) => s + f.size, 0);
      q('[data-say]').textContent = `${files.length}장 준비됐어요, ${kb(sum(rows.map(r => r[0])))}에서 ${kb(sum(files))}로 바뀌었어요`;
      q('[data-rows]').innerHTML = rows.map(([a, b]) => `<div><span>${esc(b.name)}<small>원래 이름 ${esc(a.name)}</small></span><small>${kb(b.size)}</small></div>`).join('');
      q('[data-done]').hidden = false;
    };
    root.addEventListener('input', e => {
      if (e.target.type === 'file') { if (!e.target.files.length) return; list = [...e.target.files].slice(0, 50); if (e.target.files.length > 50) toast('앞에서 50장만 넣었어요'); }
      example(); clearTimeout(wait); wait = setTimeout(draw, e.target.id === 'rnName' ? 500 : 0);
    });
    readySave(root, () => files); example();
  },
});

const LOOKS = {
  band(c, S, t, small, col) { // 아래 색판
    const h = t.h + (small ? 78 : 0) + 120; c.fillStyle = col; c.fillRect(0, S - h, S, h);
    t.draw(70, S - h + 60, '#fff', 'left'); if (small) { c.font = `600 48px ${FONT}`; c.globalAlpha = .9; c.fillText(small, 70, S - 60 - 40); c.globalAlpha = 1; }
  },
  center(c, S, t, small) { // 어둡게 하고 가운데
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, S, S);
    t.draw(S / 2, (S - t.h) / 2, '#fff', 'center'); if (small) { c.font = `600 48px ${FONT}`; c.fillText(small, S / 2, (S + t.h) / 2 + 36); }
  },
  paper(c, S, t, small, col) { // 흰 종이
    const h = t.h + (small ? 78 : 0) + 130, y = S - h - 60; c.fillStyle = '#fff'; c.fillRect(60, y, S - 120, h); c.fillStyle = col; c.fillRect(60, y, 14, h);
    t.draw(120, y + 65, '#14171f', 'left'); if (small) { c.font = `600 48px ${FONT}`; c.fillStyle = '#555c6b'; c.fillText(small, 120, y + h - 105); }
  },
};
add({
  id: 'cover', icon: 'image-square', name: '블로그 대표 사진 만들기', desc: '사진에 제목만 얹으면 대표 사진이 돼요',
  html: `<div class="cols"><div class="box">${upload('cvFile', '사진 넣기', '없으면 색 배경으로 만들어요')}
    <label for="cvTitle">큰 글자</label><textarea id="cvTitle" style="height:92px" maxlength="60">서현역 오리고기
혼자 가도 좋았어요</textarea>
    <label for="cvSmall">작은 글자</label><input id="cvSmall" value="주차부터 메뉴까지" maxlength="30">
    ${seg('cvLook', '모양', [['band', '아래 색판'], ['center', '가운데 크게'], ['paper', '흰 종이']])}
    ${seg('cvColor', '색', [['#1b3fd8', '파랑'], ['#0c6b3f', '초록'], ['#F7922F', '주황'], ['#16181d', '검정']])}</div>
    <div class="box one"><div data-img></div><button class="go" data-save>저장하기</button>${longPress}</div></div>`,
  run(root) {
    const q = s => root.querySelector(s), S = 1080;
    let img, file, turn = 0;
    const draw = async () => {
      const my = ++turn, title = q('#cvTitle').value.trim(), small = q('#cvSmall').value.trim(), look = picked(root, 'cvLook'), col = picked(root, 'cvColor');
      try { await Promise.all([document.fonts.load(`800 90px ${FONT}`, title), document.fonts.load(`600 48px ${FONT}`, small)]); } catch {}
      if (my !== turn) return;
      const cv = canvas(S, S), c = cv.getContext('2d'); c.textBaseline = 'top';
      if (img) { const s = Math.max(S / img.naturalWidth, S / img.naturalHeight); c.drawImage(img, (S - img.naturalWidth * s) / 2, (S - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); }
      else { c.fillStyle = look === 'band' ? '#dfe4ee' : col; c.fillRect(0, 0, S, S); }
      const lines = title.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 4), width = S - (look === 'paper' ? 240 : 140);
      let size = 112; do { c.font = `800 ${size}px ${FONT}`; } while (lines.some(l => c.measureText(l).width > width) && (size -= 4) > 36);
      const gap = size * 1.24;
      LOOKS[look](c, S, { h: lines.length * gap, draw(x, y, color, align) { c.font = `800 ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; lines.forEach((l, i) => c.fillText(l, x, y + i * gap)); } }, small, col);
      const f = await toFile(cv, 'cover.jpg'); if (my !== turn) return;
      file = f; const old = q('[data-img] img'); if (old) URL.revokeObjectURL(old.src);
      q('[data-img]').innerHTML = `<img src="${URL.createObjectURL(f)}" alt="만든 대표 사진">`;
    };
    root.addEventListener('input', async e => { if (e.target.type === 'file') { if (!e.target.files[0]) return; img = await readImage(e.target.files[0]); } draw(); });
    q('[data-save]').onclick = () => save([file]); draw();
  },
});

add({
  id: 'mark', icon: 'stamp', name: '사진에 이름 넣기', desc: '여러 장에 내 이름을 한 번에 새겨요',
  html: `<div class="cols"><div class="box">${upload('mkFile', '사진 여러 장 넣기', '30장까지', many)}
    <label for="mkText">넣을 글자</label><input id="mkText" value="내 블로그 이름" maxlength="30">
    ${seg('mkPos', '자리', [['br', '오른쪽 아래'], ['c', '가운데'], ['all', '전체에 반복']])}
    <div class="f"><label for="mkSize">글자 크기</label><input type="range" id="mkSize" min="2" max="10" value="4"></div>
    <div class="f"><label for="mkDim">진하기</label><input type="range" id="mkDim" min="15" max="100" value="70"></div></div>
    <div class="box one"><p class="say" data-say>사진을 넣으면 여기에 나와요</p><div class="shots"></div>${saveMany}</div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    let list = [], files = [], turn = 0, wait;
    const draw = async () => {
      if (!list.length) return;
      const my = ++turn, text = q('#mkText').value.trim(), pos = picked(root, 'mkPos'), size = +q('#mkSize').value / 100, dim = +q('#mkDim').value / 100, next = [];
      q('[data-done]').hidden = true;
      try { await document.fonts.load(`700 40px ${FONT}`, text); } catch {}
      await eachPhoto(list, async img => {
        if (my !== turn) return;
        const s = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s), cv = canvas(w, h), c = cv.getContext('2d'), px = Math.max(12, Math.min(w, h) * size * 1.2);
        c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.drawImage(img, 0, 0, w, h);
        c.font = `700 ${px}px ${FONT}`; c.fillStyle = '#fff'; c.globalAlpha = dim; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = px / 5; c.textBaseline = 'middle';
        if (pos === 'br') { c.textAlign = 'right'; c.fillText(text, w - px * .8, h - px, w * .9); }
        if (pos === 'c') { c.textAlign = 'center'; c.fillText(text, w / 2, h / 2, w * .9); }
        if (pos === 'all') { c.translate(w / 2, h / 2); c.rotate(-.4); c.textAlign = 'center'; const X = c.measureText(text).width + px * 3, Y = px * 4, far = Math.hypot(w, h) / 2; for (let y = -Math.ceil(far / Y); y * Y < far; y++) for (let x = -Math.ceil(far / X); x * X < far; x++) c.fillText(text, x * X + (y & 1) * X / 2, y * Y); }
        next.push(await toFile(cv, `photo_${String(next.length + 1).padStart(2, '0')}.jpg`));
      });
      if (my !== turn || !next.length) return;
      files = next; q('[data-say]').textContent = `${files.length}장에 넣었어요`;
      q('.shots').querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
      q('.shots').innerHTML = files.map((f, i) => `<img src="${URL.createObjectURL(f)}" alt="${i + 1}번째 사진">`).join('');
      q('[data-done]').hidden = false;
    };
    root.addEventListener('input', e => { if (e.target.type === 'file') { if (!e.target.files.length) return; list = [...e.target.files].slice(0, 30); } clearTimeout(wait); wait = setTimeout(draw, 300); });
    readySave(root, () => files);
  },
});


// ---------- 플레이스, 키워드 ----------

add({
  id: 'rank', icon: 'chart-line-up', name: '플레이스 순위 기록장', desc: '오늘 순위만 적으면 오르내림을 그래프로 쌓아줘요',
  html: `<div class="cols"><div class="box"><label for="rkShop">가게 이름</label><input id="rkShop" maxlength="30" placeholder="우리 가게"><label for="rkKey">검색어</label><input id="rkKey" maxlength="30" placeholder="서현역 맛집">
    <button data-map style="width:100%;margin-top:10px">네이버 지도에서 순위 보기</button><p class="hint">광고라고 적힌 가게는 빼고 위에서 몇 번째인지 세어주세요</p>
    <label for="rkDate">날짜</label><input type="date" id="rkDate">${money('rkN', '몇 위예요?', 0, '위')}<button class="go" data-add>기록하기</button></div>
    <div class="box"><div data-pick></div><div data-out></div><p class="hint">기록은 이 기기에만 남아요, 인터넷 기록을 지우면 같이 지워지니 가끔 복사해 두세요</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), KEY = 'rank-notes';
    let db = {}, now = '';
    try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast('이 브라우저에서는 저장이 막혀 있어요'); } };
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    q('#rkDate').value = q('#rkDate').max = today;
    const day = s => `${+s.slice(5, 7)}월 ${+s.slice(8)}일`;
    const chart = list => { // 1위가 맨 위
      const W = 520, H = 230, L = 44, R = 20, T = 18, B = 32, ranks = list.map(p => p[1]), lo = Math.max(1, Math.min(...ranks) - 1), hi = Math.max(lo + 3, Math.max(...ranks) + 1), t0 = Date.parse(list[0][0]), t1 = Date.parse(list.at(-1)[0]);
      const x = d => t1 === t0 ? (L + W - R) / 2 : L + (Date.parse(d) - t0) / (t1 - t0) * (W - L - R), y = r => T + (r - lo) / (hi - lo) * (H - T - B), ticks = [...new Set([lo, Math.round((lo + hi) / 2), hi])];
      return `<svg class="line" viewBox="0 0 ${W} ${H}" role="img" aria-label="순위 그래프, 위로 갈수록 높은 순위">${ticks.map(t => `<path d="M${L} ${y(t)}H${W - R}"/><text x="${L - 8}" y="${y(t) + 5}" text-anchor="end">${t}위</text>`).join('')}
        <text x="${L}" y="${H - 6}">${day(list[0][0])}</text>${t1 > t0 ? `<text x="${W - R}" y="${H - 6}" text-anchor="end">${day(list.at(-1)[0])}</text>` : ''}
        <polyline points="${list.map(p => `${x(p[0])},${y(p[1])}`).join(' ')}"/>${list.map(p => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5"/><circle class="hit" cx="${x(p[0])}" cy="${y(p[1])}" r="16" data-tip="${day(p[0])} ${p[1]}위"/>`).join('')}</svg>`;
    };
    const draw = () => {
      const names = Object.keys(db); if (!db[now]) now = names.at(-1) || '';
      q('[data-pick]').innerHTML = names.length > 1 ? seg('rkPick', '볼 기록', names.map(n => [esc(n), esc(n)]), names.indexOf(now)) : '';
      if (!now) return q('[data-out]').innerHTML = '<p class="say">첫 기록을 남기면 여기에 그래프가 생겨요</p>';
      const list = Object.entries(db[now]).sort(([a], [b]) => a < b ? -1 : 1), last = list.at(-1), prev = list.at(-2), diff = prev ? prev[1] - last[1] : 0;
      q('[data-out]').innerHTML = `<p class="lb">${esc(now)}</p><span class="big">${last[1]}위</span><p class="say ${diff > 0 ? 'good' : diff < 0 ? 'bad' : ''}">${!prev ? '첫 기록이에요, 다음에 또 적으면 비교해 드려요' : diff > 0 ? `지난번보다 ${diff}계단 올랐어요` : diff < 0 ? `지난번보다 ${-diff}계단 내려갔어요` : '지난번과 같아요'}</p>${chart(list)}<p class="hint" data-tipline aria-live="polite">점을 누르면 그날 순위가 나와요</p>
        <div class="lines">${list.slice(-10).reverse().map(([d, r]) => `<div><span>${day(d)} ${r}위</span><button data-del="${d}" aria-label="${day(d)} 기록 지우기">지우기</button></div>`).join('')}</div><button class="go" data-out-copy>전체 기록 복사하기</button>`;
    };
    root.addEventListener('change', e => { if (e.target.name === 'rkPick') { now = e.target.value; draw(); } });
    const tip = e => { const t = e.target.dataset?.tip; if (t) q('[data-tipline]').textContent = t; };
    root.addEventListener('pointerover', tip);
    root.addEventListener('click', e => {
      tip(e);
      const d = e.target.dataset;
      if (d.del) { delete db[now][d.del]; if (!Object.keys(db[now]).length) delete db[now]; store(); draw(); }
      if ('outCopy' in d) copy(['가게와 검색어\t날짜\t순위', ...Object.entries(db).flatMap(([n, l]) => Object.entries(l).sort().map(([a, r]) => `${n}\t${a}\t${r}`))].join('\n'));
    });
    q('[data-map]').onclick = () => { const k = q('#rkKey').value.trim(); if (!k) return toast('검색어를 먼저 적어주세요'); open(`https://map.naver.com/p/search/${encodeURIComponent(k)}`, '_blank', 'noopener'); };
    q('[data-add]').onclick = () => {
      const s = q('#rkShop').value.trim(), k = q('#rkKey').value.trim(), d = q('#rkDate').value, r = val(q('#rkN'));
      if (!s || !k || !d || !r) return toast('가게, 검색어, 날짜, 순위를 모두 적어주세요');
      now = `${s}, ${k}`; (db[now] ||= {})[d] = r; store(); q('#rkN').value = ''; draw(); toast('기록했어요');
    };
    draw();
  },
});
