// 도구 모음. 도구 하나 = add(...) 하나. html은 화면, run은 눌렀을 때 하는 일
// 계산은 전부 브라우저 안에서 끝난다. 서버로 가는 것은 more.js 키워드 검색량의 검색어뿐이다
const tools = [];
const add = tool => tools.push(tool);

// ---------- 같이 쓰는 것 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Math.round(n).toLocaleString('ko-KR');
const val = el => Math.max(0, parseFloat(String(el.value).replace(/,/g, '')) || 0);
const letters = s => [...s].length;
let toastTimer;
function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2600);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); }
  catch { toast('복사가 막혀 있어요, 글을 길게 눌러 복사해 주세요'); }
}
// 화면 조각
const seg = (id, title, list, on = 0) => `<fieldset><legend>${title}</legend><div class="seg">${list.map(([v, t, s], i) =>
  `<label><input type="radio" name="${id}" value="${v}"${i === on ? ' checked' : ''}><span>${t}${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
const money = (id, title, value, unit = '원', hint = '') => `<label for="${id}">${title}</label><div class="unit"><input id="${id}" inputmode="numeric" autocomplete="off" value="${value ? num(value) : ''}"><span>${unit}</span></div>${hint ? `<p class="hint">${hint}</p>` : ''}`;
const upload = (id, text, small, more = 'accept="image/*"') => `<label class="up">${text}<small>${small}</small><input type="file" id="${id}" ${more}></label>`;
const facts = list => `<ul class="facts">${list.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>`;
const picked = (root, id) => root.querySelector(`[name=${id}]:checked`).value;
const todo = list => `<ul class="todo">${list.map(([kind, t]) => `<li class="${kind}">${t}</li>`).join('')}</ul>`;

// 사진 읽기와 저장
function readImage(file) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => no(Error('이 사진은 열 수 없어요, JPG나 PNG로 넣어주세요'));
    img.src = URL.createObjectURL(file);
  });
}
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const toFile = (cv, name, type = 'image/jpeg') => new Promise(ok => cv.toBlob(b => ok(new File([b], name, { type })), type, .93));
async function save(files) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  for (const f of files) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.append(a); a.click(); a.remove();
    await new Promise(r => setTimeout(r, 250));
  }
}
const longPress = '<p class="hint">저장이 안 되면 사진을 길게 눌러 저장하세요</p>';

// ---------- 영상 ----------
// 숫자는 화면에서 가려지는 비율(%). 릴스 = 메타 광고 안내, 쇼츠 = 구글 광고 세로 영상 안내에 나온 값
const ZONES = { reels: [14, 6, 35, 6], shorts: [15, 18, 35, 4], both: [15, 18, 35, 6] };
add({
  id: 'safe', icon: 'frame-corners', name: '릴스 가림 확인', desc: '글자가 버튼에 가려지는지 올리기 전에 봐요',
  html: `<div class="cols"><div class="box">${upload('safeFile', '영상이나 사진 넣기', '세로 9:16 화면', 'accept="image/*,video/*"')}
    ${seg('safeWhere', '어디에 올려요?', [['reels', '릴스'], ['shorts', '쇼츠'], ['both', '둘 다']])}
    <button class="go" data-save>가이드 그림 저장하기</button>
    <p class="hint">편집 앱에서 영상 위에 겹쳐 놓고, 글자를 흰 칸 안에 맞추면 돼요</p></div>
    <div><div class="stage"><i></i><i></i><i></i><i></i><b>글자는<br>여기 안에</b></div>
    <p class="hint">메타와 구글이 광고용으로 안내하는 기준이라 넉넉한 편이에요, 폰마다 조금 다를 수 있어요</p></div></div>`,
  run(root) {
    const stage = root.querySelector('.stage');
    const draw = () => {
      const [t, r, b, l] = ZONES[picked(root, 'safeWhere')], [top, bottom, left, right] = stage.querySelectorAll('i');
      top.style.cssText = `inset:0 0 auto;height:${t}%`; bottom.style.cssText = `inset:auto 0 0;height:${b}%`;
      left.style.cssText = `left:0;top:${t}%;bottom:${b}%;width:${l}%`; right.style.cssText = `right:0;top:${t}%;bottom:${b}%;width:${r}%`;
      top.textContent = '가려지는 자리'; bottom.textContent = '계정 이름, 설명, 버튼에 가려지는 자리';
      stage.querySelector('b').style.cssText = `inset:${t}% ${r}% ${b}% ${l}%`;
    };
    root.addEventListener('change', async e => {
      if (e.target.type !== 'file') return draw();
      const file = e.target.files[0];
      if (!file) return;
      let media;
      if (file.type.startsWith('video')) {
        media = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: URL.createObjectURL(file) });
        media.onerror = () => toast('이 영상은 열 수 없어요, MP4로 넣어주세요');
      } else media = await readImage(file);
      stage.querySelector('img,video')?.remove();
      stage.prepend(media); stage.querySelector('b').className = 'seen';
    });
    root.querySelector('[data-save]').onclick = async () => {
      const [t, r, b, l] = ZONES[picked(root, 'safeWhere')], cv = canvas(1080, 1920), c = cv.getContext('2d');
      const x = 10.8 * l, y = 19.2 * t, w = 1080 - 10.8 * (l + r), h = 1920 - 19.2 * (t + b);
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, 1080, 1920); c.clearRect(x, y, w, h);
      c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(x + 4, y + 4, w - 8, h - 8);
      await save([await toFile(cv, 'safezone.png', 'image/png')]);
    };
    draw();
  },
});

add({
  id: 'script', icon: 'timer', name: '대본 시간 재기', desc: '읽으면 몇 초인지, 첫 3초에 뭐가 들리는지 봐요',
  html: `<div class="cols"><div class="box"><label for="scText">대본</label>
    <textarea id="scText" style="height:240px">릴스 조회수, 첫 3초에서 거의 정해져요
저도 처음엔 인사부터 했어요
그런데 인사를 빼고 결과부터 보여주니까 끝까지 보는 사람이 늘었어요
오늘은 첫 장면을 고르는 방법 세 가지를 알려드릴게요</textarea><p class="hint">지우고 내 대본을 입력하세요</p>
    ${seg('scSpeed', '말하는 속도', [['4', '천천히'], ['5', '보통'], ['6', '빠르게']], 1)}
    ${seg('scGoal', '목표 길이', [['15', '15초'], ['30', '30초'], ['60', '60초'], ['90', '90초']], 1)}</div>
    <div class="box"><span class="big" data-sec></span><p class="say" data-say></p>
    <p class="lb">첫 3초에 들리는 말</p><p class="out" data-first></p>
    <button class="go" data-read>직접 읽고 재기</button>
    <p class="hint" data-mine>누르고 소리 내어 읽은 뒤 다시 누르면, 내 말 속도로 계산해요</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), text = q('#scText');
    let mine = 0, start = 0;
    const count = s => letters(s.replace(/[\s.,!?~'"…]/g, ''));
    const draw = () => {
      const speed = mine || +picked(root, 'scSpeed'), n = count(text.value), sec = n / speed, goal = +picked(root, 'scGoal');
      q('[data-sec]').textContent = `${sec < 10 ? Math.round(sec * 10) / 10 : Math.round(sec)}초`;
      const over = Math.ceil(n - goal * speed);
      q('[data-say]').className = `say ${over > 0 ? 'bad' : 'good'}`;
      q('[data-say]').textContent = !n ? '대본을 입력하면 시간이 나와요' : over > 0 ? `${goal}초에 맞추려면 ${num(over)}자쯤 줄이세요` : `${goal}초 안에 들어가요`;
      let i = 0, seen = 0;
      const chars = [...text.value.trim()];
      while (i < chars.length && seen < speed * 3) seen += count(chars[i++]);
      q('[data-first]').innerHTML = `<mark>${esc(chars.slice(0, i).join(''))}</mark>${esc(chars.slice(i, i + 25).join(''))}`;
    };
    root.addEventListener('input', e => { if (e.target.name === 'scSpeed') { mine = 0; q('[data-mine]').textContent = '고른 속도로 계산하고 있어요'; } draw(); });
    q('[data-read]').onclick = e => {
      if (!start) { if (!count(text.value)) return toast('대본을 먼저 입력해 주세요'); start = performance.now(); e.target.textContent = '다 읽었어요'; q('[data-mine]').textContent = '재는 중이에요, 끝까지 읽고 눌러주세요'; return; }
      const sec = (performance.now() - start) / 1000; start = 0; e.target.textContent = '다시 읽고 재기';
      const speed = count(text.value) / sec;
      if (speed > 15) return q('[data-mine]').textContent = '너무 빨리 눌렀어요, 끝까지 읽고 다시 재주세요';
      mine = speed; q('[data-mine]').textContent = `내 속도는 1초에 ${mine.toFixed(1)}자예요, 이 속도로 계산했어요`; draw();
    };
    draw();
  },
});

add({
  id: 'thumb', icon: 'youtube-logo', name: '썸네일 작게 보기', desc: '폰에서 작게 떠도 글자가 읽히는지 봐요',
  html: `<div class="cols"><div class="box">${upload('ytFile', '썸네일 넣기', '가로 16:9 사진')}
    <label for="ytTitle">영상 제목</label><input id="ytTitle" value="카페 사장님이 직접 찍는 릴스, 폰 하나면 됩니다" maxlength="100"><p class="hint" data-len></p>
    ${todo([['tip', '가장 작은 화면에서 안 읽히는 글자는 빼는 게 나아요'], ['tip', '오른쪽 아래는 영상 시간이 덮어요, 글자를 두지 마세요']])}</div>
    <div class="box yt"><div class="full"><figure><em>12:34</em></figure><p></p></div>
    <div><figure style="width:168px"><em>12:34</em></figure><p></p></div>
    <div><figure style="width:110px"><em>12:34</em></figure><p></p></div></div></div>`,
  run(root) {
    const title = root.querySelector('#ytTitle');
    const draw = () => { root.querySelectorAll('.yt p').forEach(p => p.textContent = title.value); root.querySelector('[data-len]').textContent = `${letters(title.value)}자, 유튜브 제목은 100자까지예요. 뒤가 잘려도 뜻이 통하게 중요한 말을 앞에 두세요`; };
    title.oninput = draw; draw();
    root.querySelector('#ytFile').onchange = async e => {
      if (!e.target.files[0]) return;
      const img = await readImage(e.target.files[0]);
      root.querySelectorAll('figure').forEach(f => { f.querySelector('img')?.remove(); f.prepend(img.cloneNode()); });
      if (Math.abs(img.naturalWidth / img.naturalHeight - 16 / 9) > .03) toast('16:9 사진이 아니라서 가장자리가 잘려 보여요');
    };
  },
});

// ---------- 사진 ----------
add({
  id: 'cut', icon: 'scissors', name: '카드뉴스 자르기', desc: '긴 그림 한 장을 넘겨 보는 카드로 나눠요',
  html: `<div class="cols"><div class="box">${upload('cutFile', '긴 그림 넣기', '가로로 길어도, 세로로 길어도 돼요')}
    ${seg('cutRatio', '카드 모양', [['0.8', '세로 4:5'], ['0.75', '세로 3:4'], ['1', '정사각형']])}
    <div class="f"><label for="cutN">몇 장으로 나눌까요? <b data-n>3장</b></label><input type="range" id="cutN" min="2" max="10" value="3"></div></div>
    <div class="box"><p class="say" data-say>그림을 넣으면 여기에 카드가 나와요</p><div class="shots"></div><div data-done hidden><button class="go" data-save>전부 저장하기</button>${longPress}</div></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), n = q('#cutN');
    let img, files = [], turn = 0;
    const guess = () => { const a = img.naturalWidth / img.naturalHeight, r = +picked(root, 'cutRatio'); n.value = Math.min(10, Math.max(2, Math.round(a > r ? a / r : r / a))); };
    const draw = async () => {
      q('[data-n]').textContent = `${n.value}장`;
      if (!img) return;
      const my = ++turn, r = +picked(root, 'cutRatio'), k = +n.value, iw = img.naturalWidth, ih = img.naturalHeight, wide = iw / ih > r;
      const all = wide ? r * k : r / k; // 카드를 다 이어 붙인 모양
      const w = Math.min(iw, ih * all), h = w / all, x = (iw - w) / 2, y = (ih - h) / 2, W = 1080, H = Math.round(W / r), next = [];
      for (let i = 0; i < k; i++) {
        const cv = canvas(W, H), c = cv.getContext('2d');
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
        if (wide) c.drawImage(img, x + w / k * i, y, w / k, h, 0, 0, W, H); else c.drawImage(img, x, y + h / k * i, w, h / k, 0, 0, W, H);
        next.push(await toFile(cv, `card_${String(i + 1).padStart(2, '0')}.jpg`));
      }
      if (my !== turn) return;
      files = next;
      const lost = Math.round((1 - w * h / (iw * ih)) * 100), side = w < iw - 1 ? '양옆' : '위아래';
      q('[data-say]').textContent = lost > 1 ? `${side}가 ${lost}% 잘려요, 장수를 바꾸면 줄어들 수 있어요` : '잘리는 곳 없이 딱 맞아요';
      q('.shots').querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
      q('.shots').innerHTML = files.map((f, i) => `<img src="${URL.createObjectURL(f)}" alt="카드 ${i + 1}장째">`).join('');
      q('[data-done]').hidden = false;
    };
    root.addEventListener('input', async e => {
      if (e.target.type === 'file') { if (!e.target.files[0]) return; img = await readImage(e.target.files[0]); guess(); }
      if (e.target.name === 'cutRatio' && img) guess();
      draw();
    });
    q('[data-save]').onclick = () => save(files);
  },
});

const SIZES = [['1080x1350', '인스타 피드', '세로 4:5'], ['1080x1080', '인스타 피드', '정사각형'], ['1080x1920', '릴스, 스토리', '세로 9:16'], ['1280x720', '유튜브 썸네일', '가로 16:9'], ['1200x630', '링크 미리보기', '가로로 넓게']];
add({
  id: 'size', icon: 'crop', name: '사진 크기 맞추기', desc: '올릴 곳만 고르면 크기를 맞춰줘요',
  html: `<div class="cols"><div class="box">${upload('szFile', '사진 넣기', 'JPG, PNG')}
    ${seg('szTo', '어디에 올려요?', SIZES)}
    ${seg('szFit', '모양이 안 맞으면', [['fill', '꽉 채우기', '가장자리가 잘려요'], ['blur', '흐린 배경', '안 잘려요'], ['white', '흰 여백', '안 잘려요']])}
    <div class="f" data-move><label for="szPos">잘리는 위치 옮기기</label><input type="range" id="szPos" min="0" max="100" value="50"></div></div>
    <div class="box one"><p class="say" data-say>사진을 넣으면 여기에 나와요</p><div data-img></div><div data-done hidden><button class="go" data-save>저장하기</button>${longPress}</div></div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    let img, file, turn = 0;
    const draw = async () => {
      const [W, H] = picked(root, 'szTo').split('x').map(Number), fit = picked(root, 'szFit'), pos = q('#szPos').value / 100;
      q('[data-move]').hidden = fit !== 'fill';
      if (!img) return;
      const my = ++turn, cv = canvas(W, H), c = cv.getContext('2d'), iw = img.naturalWidth, ih = img.naturalHeight;
      const put = (scale, p, cx = c) => cx.drawImage(img, (W - iw * scale) * p, (H - ih * scale) * p, iw * scale, ih * scale);
      const cover = Math.max(W / iw, H / ih), inside = Math.min(W / iw, H / ih);
      c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      if (fit === 'fill') put(cover, pos);
      if (fit === 'blur') { // 아주 작게 그렸다가 크게 늘려서 흐리게 만든다. 아이폰에서도 된다
        let small = canvas(Math.round(W / 60), Math.round(H / 60)), s = cover / 60;
        small.getContext('2d').drawImage(img, (small.width - iw * s) / 2, (small.height - ih * s) / 2, iw * s, ih * s);
        c.imageSmoothingQuality = 'high'; c.drawImage(small, -W * .05, -H * .05, W * 1.1, H * 1.1);
        c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, 0, W, H);
      }
      if (fit !== 'fill') put(inside, .5);
      const f = await toFile(cv, `photo_${W}x${H}.jpg`);
      if (my !== turn) return;
      file = f;
      q('[data-say]').textContent = `${num(W)} x ${num(H)} 크기로 맞췄어요`;
      const old = q('[data-img] img'); if (old) URL.revokeObjectURL(old.src);
      q('[data-img]').innerHTML = `<img src="${URL.createObjectURL(file)}" alt="크기를 맞춘 사진" style="margin-top:14px">`;
      q('[data-done]').hidden = false;
      if (cover > 1.3 && fit === 'fill') q('[data-say]').textContent += ', 원본이 작아서 흐릴 수 있어요';
    };
    root.addEventListener('input', async e => { if (e.target.type === 'file') { if (!e.target.files[0]) return; img = await readImage(e.target.files[0]); } draw(); });
    q('[data-save]').onclick = () => save([file]);
    draw();
  },
});

add({
  id: 'feed', icon: 'squares-four', name: '피드 미리보기', desc: '프로필에 나란히 놓였을 때 어울리는지 봐요',
  html: `<div class="cols"><div class="box">${upload('fdFile', '사진 여러 장 넣기', '9장까지, 먼저 넣은 사진이 맨 앞', 'accept="image/*" multiple')}
    <p class="hint" data-say style="margin-top:16px">사진 두 장을 차례로 누르면 자리가 바뀌어요</p><button data-clear style="margin-top:14px">비우기</button></div>
    <div class="feed"></div></div>`,
  run(root) {
    let list = [], from = -1;
    const grid = root.querySelector('.feed');
    const draw = () => grid.innerHTML = Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-pressed="${i === from}" aria-label="${i + 1}번째 자리">${list[i] ? `<img src="${list[i]}" alt="">` : ''}</button>`).join('');
    root.querySelector('#fdFile').onchange = async e => {
      const files = [...e.target.files]; e.target.value = '';
      for (const f of files.slice(0, 9 - list.length)) list.push((await readImage(f)).src);
      if (files.length && list.length === 9) toast('9장이 다 찼어요');
      draw();
    };
    grid.onclick = e => {
      const b = e.target.closest('button'), i = b ? +b.dataset.i : -1;
      if (!list[i]) return;
      if (from < 0) from = i; else { [list[from], list[i]] = [list[i], list[from]]; from = -1; }
      draw();
    };
    root.querySelector('[data-clear]').onclick = () => { list = []; from = -1; draw(); };
    draw();
  },
});

// ---------- 글 ----------
// 받침에 맞는 조사 붙이기
const josa = (word, a, b) => { const c = word.trim().slice(-1).charCodeAt(0) - 0xac00; return word + (c >= 0 && c < 11172 ? (c % 28 ? a : b) : b); };
const HOOKS = [
  ['질문', (t, w) => `${w}, ${t} 혹시 이렇게 하고 계세요?`], ['질문', t => `${josa(t, '은', '는')} 왜 나만 안 될까요?`], ['질문', t => `${t} 시작하기 전에 이거 확인했나요?`],
  ['실수', (t, w, n) => `${josa(w, '이', '가')} ${t}에서 자주 하는 실수 ${n}가지`], ['실수', t => `${t} 할 때 이것만은 하지 마세요`], ['실수', t => `열심히 해도 ${josa(t, '이', '가')} 안 되는 이유`],
  ['숫자', (t, w, n) => `${t} 처음이면 ${n}가지만 기억하세요`], ['숫자', (t, w, n) => `${josa(t, '을', '를')} 바꾸는 방법 ${n}가지`], ['숫자', (t, w, n) => `${t}, 순서대로 ${n}단계면 끝나요`],
  ['반전', t => `${t}, 열심히만 하면 안 돼요`], ['반전', t => `돈 쓰기 전에 ${t}부터 보세요`], ['반전', t => `${t}, 생각보다 어렵지 않아요`],
  ['저장', (t, w) => `${w}라면 저장하세요, ${t} 정리`.replace(/(.)라면/, (m, c) => josa(c, '이', '') + '라면')], ['저장', (t, w, n) => `${t} 막힐 때 꺼내 보는 ${n}가지`], ['저장', t => `${t}, 이 순서대로 따라 하세요`],
];
add({
  id: 'hook', icon: 'lightbulb', name: '첫 문장 만들기', desc: '주제만 입력하면 멈추게 하는 첫 문장이 나와요',
  html: `<div class="cols"><div class="box"><label for="hkTopic">무엇에 대한 콘텐츠예요?</label><input id="hkTopic" value="인스타 릴스" maxlength="30">
    <label for="hkWho">누가 봤으면 좋겠어요?</label><input id="hkWho" value="카페 사장님" maxlength="20">
    <label for="hkN">알려줄 내용은 몇 가지예요?</label><input id="hkN" type="number" inputmode="numeric" min="2" max="30" value="3">
    <button class="go" data-more>다른 문장 보기</button><p class="hint">본문에 정말 있는 내용만 골라 쓰세요, 제목과 다르면 바로 나가요</p></div><div class="box lines"></div></div>`,
  run(root) {
    const q = s => root.querySelector(s); let page = 0;
    const draw = () => {
      const t = q('#hkTopic').value.trim() || '이것', w = q('#hkWho').value.trim() || '초보', n = Math.min(30, Math.max(2, Math.round(val(q('#hkN'))) || 3));
      q('.lines').innerHTML = HOOKS.filter((_, i) => i % 3 === page).map(([kind, make]) => { const s = make(t, w, n); return `<div><span>${esc(s)}<small>${kind}, ${letters(s)}자</small></span><button data-copy="${esc(s)}">복사</button></div>`; }).join('');
    };
    root.addEventListener('input', draw);
    q('[data-more]').onclick = () => { page = (page + 1) % 3; draw(); };
    draw();
  },
});

add({
  id: 'caption', icon: 'text-align-left', name: '인스타 글 정리', desc: '첫 줄, 글자 수, 해시태그를 한 번에 봐요',
  html: `<div class="cols"><div class="box"><label for="cpText">인스타에 올릴 글</label><textarea id="cpText" style="height:290px">오늘은 비가 와서 따뜻한 메뉴를 준비했어요

창가 자리에서 드시면 더 좋아요
오후 3시까지는 자리가 여유 있어요

#분당카페 #서현카페 #비오는날카페 #따뜻한커피 #창가자리 #카페추천 #분당카페</textarea><p class="hint">지우고 내 글을 입력하세요</p></div>
    <div class="box"><p class="lb">피드에서 처음 보이는 모습</p><div class="ig"><p></p><small>더 보기</small></div><div data-list></div>
    <button class="go" data-clean>해시태그 정리하고 복사하기</button><p class="hint">겹치는 태그를 빼고 앞에서부터 5개만 글 끝에 모아요</p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), text = q('#cpText'), TAG = /#[^\s#.,!?]+/g;
    const draw = () => {
      const s = text.value, tags = s.match(TAG) || [], first = s.trim().split('\n')[0] || '', n = letters(s);
      q('.ig p').textContent = s.trim() || '글을 입력해 주세요';
      q('[data-list]').innerHTML = todo([
        [n > 2200 ? '' : 'ok', n > 2200 ? `${num(n)}자예요, 2,200자까지만 올라가요` : `${num(n)}자, 2,200자 안에 들어가요`],
        [tags.length > 5 ? '' : 'ok', tags.length > 5 ? `해시태그가 ${tags.length}개예요, 인스타는 5개까지로 줄였어요` : `해시태그 ${tags.length}개, 5개 안에 들어가요`],
        ...(new Set(tags).size < tags.length ? [['', '같은 해시태그가 두 번 들어갔어요']] : []),
        ...(first.startsWith('#') ? [['', '첫 줄이 해시태그예요, 하고 싶은 말을 먼저 쓰세요']] : letters(first) > 40 ? [['tip', `첫 줄이 ${letters(first)}자로 길어요, 중요한 말을 앞쪽에 두세요`]] : []),
      ]);
    };
    text.oninput = draw; draw();
    q('[data-clean]').onclick = () => {
      const tags = [...new Set(text.value.match(TAG) || [])].slice(0, 5);
      const body = text.value.replace(TAG, '').replace(/[ \t]+$/gm, '').replace(/ {2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      text.value = [body, tags.join(' ')].filter(Boolean).join('\n\n'); draw(); copy(text.value);
    };
  },
});

// 표현 기준: 공정거래위원회 경제적 이해관계 표시 안내서, 추천 보증 심사지침(2024.12.1 시행)
const VAGUE = [[/체험단/, '체험단'], [/원고료\s*지급/, '원고료 지급'], [/#?\b(AD|PR|sp|spon|sponsor(ed)?|advertisement|collaboration|ambassador)\b/i, '영어 표시'], [/thanks\s*to/i, 'Thanks to'], [/받을\s*수\s*있/, '받을 수 있음 같은 조건부 표현']];
const CLEAR = /광고|협찬|(제공|지원|대가|원고료|수수료|할인|광고비)[을를]?\s*받/;
const AD_LINE = { free: '[광고] 업체에서 제품이나 서비스를 무료로 제공받아 썼어요', pay: '[광고] 업체에서 돈을 받고 썼어요', sale: '[광고] 업체에서 할인을 받고 썼어요', link: '[광고] 이 링크로 사면 제가 수수료를 받아요' };
add({
  id: 'ad', icon: 'seal-check', name: '광고 표시 확인', desc: '협찬받은 글, 표시를 제대로 했는지 봐요',
  html: `<div class="cols"><div class="box">${seg('adGot', '무엇을 받았어요?', [['free', '무료 제공'], ['pay', '돈'], ['sale', '할인'], ['link', '링크 수수료']])}
    <p class="lb">첫 줄에 이렇게 쓰세요</p><p class="out" data-line></p><button data-line-copy style="margin-top:10px">복사</button>
    <label for="adText">쓴 글을 붙여넣으면 확인해 드려요</label><textarea id="adText">체험단으로 다녀온 서현역 맛집이에요
고기가 정말 부드럽고 반찬도 다양했어요</textarea><p class="hint">지우고 내 글을 입력하세요</p></div>
    <div class="box"><p class="say" data-say></p><div data-list></div>
    <p class="lb">영상이라면</p><p>제목이나 영상 안에 표시하고, 영상 전체가 광고면 시작과 끝에 넣고 중간에도 반복하세요</p>
    <p class="hint">공정거래위원회 안내를 바탕으로 한 간단 확인이에요, 법률 판단은 아니에요<br><a href="https://www.easylaw.go.kr/CSA/template/hwp/csm/1575/2-3-1-5/parsed/content.view.html" target="_blank" rel="noopener">기준 보기, 찾기쉬운 생활법령</a></p></div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    const draw = () => {
      q('[data-line]').textContent = AD_LINE[picked(root, 'adGot')];
      const s = q('#adText').value.trim(), first = s.split('\n').slice(0, 1).join(''), start = [...first].slice(0, 80).join('');
      if (!s) { q('[data-say]').textContent = '글을 입력해 주세요'; q('[data-say]').className = 'say'; q('[data-list]').innerHTML = ''; return; }
      const maybe = /받을\s*수\s*있/.test(start), clear = CLEAR.test(start) && !maybe, later = CLEAR.test(s), bad = VAGUE.filter(([r]) => r.test(s)).map(v => v[1]);
      q('[data-say]').className = `say ${clear ? 'good' : 'bad'}`;
      q('[data-say]').textContent = clear ? '첫 줄에 광고 표시가 있어요' : later && !maybe ? '표시가 너무 뒤에 있어요' : '첫 줄에 광고 표시가 없어요';
      q('[data-list]').innerHTML = todo([
        [clear ? 'ok' : '', clear ? '제목이나 글 첫 부분에 두는 게 기준이에요, 잘하셨어요' : '추천 문장을 글 맨 첫 줄이나 제목에 넣으세요, 더 보기를 눌러야 보이면 부족해요'],
        ...bad.map(b => ['', `${b}만으로는 부족해요, 무엇을 받았는지 한글로 쓰세요`]),
      ]);
    };
    root.addEventListener('input', draw); q('[data-line-copy]').onclick = () => copy(q('[data-line]').textContent); draw();
  },
});

// ---------- 홍보 ----------
add({
  id: 'profit', icon: 'calculator', name: '광고 손익 계산', desc: '광고비 쓰고 진짜 남았는지 계산해요',
  html: `<div class="cols"><div class="box">${money('pfPrice', '한 번 팔 때 받는 돈', 30000)}${money('pfCost', '그중에 나가는 돈', 18000, '원', '재료비, 포장비, 배달비, 수수료를 더한 금액')}
    ${money('pfAd', '쓴 광고비', 200000)}${money('pfN', '광고로 들어온 주문', 14, '건')}<p class="hint">내 숫자로 바꿔주세요</p></div>
    <div class="box"><p class="lb">광고비 빼고</p><span class="big" data-left></span><p class="say" data-say></p><div data-facts></div></div></div>`,
  run(root) {
    const q = s => root.querySelector(s);
    const draw = () => {
      const [p, c, a, n] = ['Price', 'Cost', 'Ad', 'N'].map(k => val(q('#pf' + k))), one = p - c, left = one * n - a, need = one > 0 ? Math.ceil(a / one) : 0;
      q('[data-left]').textContent = `${left < 0 ? '-' : ''}${num(Math.abs(left))}원`;
      q('[data-left]').className = `big ${left < 0 ? 'bad' : 'good'}`;
      q('[data-say]').textContent = one <= 0 ? '팔수록 손해예요, 광고보다 가격이나 원가를 먼저 바꾸세요' : left < 0 ? `본전까지 ${num(need - n)}건 더 필요해요` : left === 0 ? '딱 본전이에요' : '광고비를 빼고도 남았어요';
      q('[data-facts]').innerHTML = facts([['한 건 팔면 남는 돈', `${num(one)}원`], ['주문 한 건에 쓴 광고비', n ? `${num(a / n)}원` : '주문이 없어요'], ['본전이 되는 주문 수', one > 0 ? `${num(need)}건` : '없어요'],
        ['광고비의 몇 배를 팔았나 (ROAS)', a ? `${num(p * n / a * 100)}%` : '광고비가 없어요'], ['본전이 되는 ROAS', one > 0 ? `${num(p / one * 100)}%` : '없어요']]);
    };
    root.addEventListener('input', draw); draw();
  },
});

const PLACES = [['instagram,profile', '인스타 프로필'], ['instagram,story', '인스타 스토리'], ['naver,blog', '블로그'], ['daangn,post', '당근'], ['kakao,message', '카톡'], ['offline,print', '전단지, 매장'], ['', '표시 없이 QR만']];
add({
  id: 'link', icon: 'qr-code', name: '링크와 QR 만들기', desc: '손님이 어디서 보고 왔는지 알 수 있어요',
  html: `<div class="cols"><div class="box"><label for="lkUrl">연결할 주소</label><input id="lkUrl" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="https://" value="https://example.com">
    ${seg('lkTo', '어디에 놓을 링크예요?', PLACES)}
    <div class="f" data-camp><label for="lkName">행사 이름, 없으면 비워두세요</label><input id="lkName" placeholder="1월 이벤트" maxlength="40"></div></div>
    <div class="box"><p class="say bad" data-err hidden></p><div data-ok><canvas class="qr" aria-label="QR 코드"></canvas><p class="out" data-url></p>
    <button class="go" data-url-copy>링크 복사하기</button><button data-save style="width:100%;margin-top:10px">QR 저장하기</button>
    <p class="hint">구글 애널리틱스 같은 방문 분석을 켜 둔 홈페이지라면, 어디서 왔는지 따로 보여요. 인쇄하기 전에 폰으로 꼭 찍어보세요</p></div></div></div>`,
  run(root) {
    const q = s => root.querySelector(s), cv = q('.qr');
    const draw = () => {
      const raw = q('#lkUrl').value.trim(), to = picked(root, 'lkTo'), name = q('#lkName').value.trim();
      let url = '', err = '';
      q('[data-camp]').hidden = !to;
      try {
        const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : 'https://' + raw);
        if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw 0;
        if (to) { const [a, b] = to.split(','); u.searchParams.set('utm_source', a); u.searchParams.set('utm_medium', b); if (name) u.searchParams.set('utm_campaign', name.replace(/\s+/g, '_')); }
        url = u.href;
        const code = qrcode(0, 'M'); code.addData(url); code.make();
        const n = code.getModuleCount(), s = Math.ceil(1000 / (n + 8)); cv.width = cv.height = (n + 8) * s;
        const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.width); c.fillStyle = '#000';
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) c.fillRect((x + 4) * s, (y + 4) * s, s, s);
      } catch { err = url ? '주소가 너무 길어서 QR로 만들 수 없어요' : '주소를 확인해 주세요, 예를 들면 example.com'; }
      q('[data-err]').hidden = !err; q('[data-err]').textContent = err; q('[data-ok]').hidden = !!err; q('[data-url]').textContent = url;
    };
    root.addEventListener('input', draw); draw();
    q('[data-url-copy]').onclick = () => copy(q('[data-url]').textContent);
    q('[data-save]').onclick = async () => save([await toFile(cv, 'QR.png', 'image/png')]);
  },
});

add({
  id: 'draw', icon: 'gift', name: '댓글 이벤트 추첨', desc: '이름만 붙여넣으면 공평하게 뽑아요',
  html: `<div class="cols"><div class="box"><label for="drList">참여한 사람, 한 줄에 한 명</label><textarea id="drList" placeholder="아이디나 이름을 붙여넣으세요"></textarea>
    <p class="hint" data-n></p><label class="check"><input type="checkbox" id="drOnce" checked>같은 사람은 한 번만 세기</label>
    <label for="drN">몇 명 뽑을까요?</label><input id="drN" type="number" inputmode="numeric" min="1" value="1"><button class="go" data-go>뽑기</button></div>
    <div class="box"><p class="lb">당첨</p><div class="lines win" data-win aria-live="polite">아직 안 뽑았어요</div><p class="hint" data-when></p><button data-res hidden style="margin-top:14px">결과 복사</button></div></div>`,
  run(root) {
    const q = s => root.querySelector(s); let result = '';
    const people = () => { const l = q('#drList').value.split('\n').map(s => s.trim()).filter(Boolean); return q('#drOnce').checked ? [...new Map(l.map(x => [x.replace(/^@/, '').toLowerCase(), x])).values()] : l; };
    const count = () => q('[data-n]').textContent = `${num(people().length)}명이 들어 있어요`;
    root.addEventListener('input', count); count();
    // 치우치지 않는 난수
    const dice = n => { const max = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= max); return b[0] % n; };
    q('[data-go]').onclick = () => {
      const l = people(), all = l.length, n = Math.floor(val(q('#drN')));
      if (!all) return toast('참여한 사람을 먼저 넣어주세요');
      if (n < 1 || n > all) return toast(`1명부터 ${num(all)}명까지 뽑을 수 있어요`);
      const win = Array.from({ length: n }, () => l.splice(dice(l.length), 1)[0]), when = new Date().toLocaleString('ko-KR');
      q('[data-win]').innerHTML = win.map(w => `<div>${esc(w)}</div>`).join('');
      q('[data-when]').textContent = `${when}, ${num(all)}명 중 ${num(n)}명`;
      result = `당첨자\n${win.join('\n')}\n\n${when}, ${num(all)}명 중 ${num(n)}명 추첨`; q('[data-res]').hidden = false;
    };
    q('[data-res]').onclick = () => copy(result);
  },
});
