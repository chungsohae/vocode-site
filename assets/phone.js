/* 휴대폰 첫 페이지의 움직임. 스크롤 위치를 --p로 넘기고 모양은 phone.css가 정해요 */
(() => {
  const phone = matchMedia('(max-width:860px)');
  if (!phone.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = v => Math.min(1, Math.max(0, v));
  document.documentElement.classList.add('mo');
  /* 아이폰에서 누르는 느낌(:active)이 나려면 필요해요 */
  document.addEventListener('touchstart', () => {}, { passive: true });

  /* 로고 입체로 쌓기 */
  const hero = $('.hero'), logo = $('.logo', hero), [stripes, lion] = $$('img', logo);
  const turn = document.createElement('div'), sway = document.createElement('div');
  turn.className = 'turn'; sway.className = 'sway'; lion.classList.add('lion');
  logo.append(turn); turn.append(sway); sway.append(stripes);
  for (let z = 1; z < 9; z++) { const c = stripes.cloneNode(); c.className = 'deep'; c.style.setProperty('--z', z); sway.append(c); }
  sway.append(lion);

  /* 손가락으로 옆으로 밀면 로고가 돌아가요 */
  let from = null, drag = 0, back = 0;
  const spin = v => turn.style.setProperty('--drag', (drag = v).toFixed(1));
  hero.addEventListener('pointerdown', e => { from = e.clientX - drag * 2; cancelAnimationFrame(back); });
  hero.addEventListener('pointermove', e => { if (from !== null) spin(Math.max(-70, Math.min(70, (e.clientX - from) / 2))); });
  const rest = () => { from = null; const go = () => { spin(drag * .92); if (Math.abs(drag) > .2) back = requestAnimationFrame(go); else spin(0); }; go(); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => hero.addEventListener(n, () => { if (from !== null) rest(); }));

  /* 제목을 글자로 나누기. 읽어 주는 기기에는 온전한 문장을 줘요 */
  const heads = $$('h2.rise');
  heads.forEach(h => {
    const lines = $$(':scope>span>span', h), all = lines.map(l => l.textContent).join('').length;
    h.setAttribute('aria-label', lines.map(l => l.textContent).join(' '));
    let n = 0;
    lines.forEach(l => {
      l.parentNode.setAttribute('aria-hidden', 'true');
      const t = l.textContent; l.textContent = '';
      t.split(/(\s)/).forEach(w => {
        const u = document.createElement('span'); if (w.trim()) u.style.whiteSpace = 'nowrap';
        [...w].forEach(c => { const i = document.createElement('i'); i.textContent = c; i.style.setProperty('--n', (n++ / all).toFixed(3)); u.append(i); });
        l.append(u);
      });
    });
    h.classList.add('lit');
  });

  /* 숫자 올라가기 */
  const count = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    count.unobserve(e.target);
    const d = e.target, full = d.textContent, m = full.match(/[\d.]+/)[0], dot = (m.split('.')[1] || '').length, t0 = performance.now();
    d.setAttribute('aria-label', full);
    const go = t => { const k = clamp((t - t0) / 1100), v = 1 - Math.pow(1 - k, 4); d.textContent = k < 1 ? full.replace(m, (m * v).toFixed(dot)) : full; if (k < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }), { threshold: .6 });
  $$('.nums dd').forEach(d => count.observe(d));

  /* 스크롤에 맞춰 움직이기. 화면 아래 a 지점에서 시작해 b 지점에서 끝나요 */
  const proof = $('.proof'), first = $('article', proof), second = $('article+article', proof), books = $('.free span');
  const old = new Map();
  const put = (el, v) => { v = clamp(v).toFixed(3); if (old.get(el) !== v) { old.set(el, v); el.style.setProperty('--p', v); } };
  const rows = $$('.goods li');
  const draw = () => {
    const H = innerHeight, rise = (el, a, b) => { const y = el.getBoundingClientRect().top / H; return (a - y) / (a - b); };
    put(hero, scrollY / hero.offsetHeight);
    heads.forEach(h => put(h, rise(h, .88, .5)));
    const top = parseFloat(getComputedStyle(first).top);
    put(first, 1 - (second.getBoundingClientRect().top - top) / (second.offsetHeight + H * .1));
    rows.forEach(r => put(r, rise(r, .96, .72)));
    put(books, rise(books, .92, .5));
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); draw();
})();
