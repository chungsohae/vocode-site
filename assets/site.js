(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* 등장 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('[data-in]').forEach(e => { if (!e.closest('.hero')) io.observe(e); });

  /* 카드 묶음 */
  $$('.offer,.proof,.ways').forEach(g => $$('article', g).forEach((e, i) => { e.classList.add('step'); e.style.setProperty('--i', i); io.observe(e); }));

  /* 스크롤하면 켜지는 문장: 낱말로 쪼개요 */
  const say = $('.say p');
  let words = [];
  if (say) {
    say.innerHTML = say.innerHTML.split(/(<br\s*\/?>|\s+)/).map(w => /^(\s*|<br.*)$/.test(w) ? w : `<i>${w}</i>`).join('');
    words = $$('i', say);
  }

  /* 직접: 사장님이 입력하면 AI가 쓰고, 사장님이 확인해요 */
  const board = $('.board');
  if (board) {
    const jobs = $$('.job', board), tabs = $$('.tabs button'), ok = $('.ok', board), me = $('.cur.me', board), ai = $('.cur.ai', board);
    /* 글자마다 나눠 두고, 읽어 주는 기기에는 온전한 문장을 줘요 */
    if (!calm) jobs.forEach(job => $$('p', job).forEach(p => {
      const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = p.innerText.replace(/\n/g, ' ');
      const box = document.createElement('span'); box.setAttribute('aria-hidden', 'true');
      p.childNodes.forEach(nd => nd.nodeType === 3 ? nd.textContent.trim().split(/(\s+)/).forEach(w => {
        const u = document.createElement('span'); u.style.whiteSpace = /^\s+$/.test(w) ? '' : 'nowrap';
        [...w].forEach(c => { const i = document.createElement('i'); i.className = 'off'; i.textContent = c; u.append(i); }); box.append(u);
      }) : box.append(nd.cloneNode()));
      p.replaceChildren(sr, box);
    }));
    let run = 0;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const put = (c, el, fx, fy) => {
      const b = board.getBoundingClientRect(), r = el.getBoundingClientRect();
      const x = clamp(r.left - b.left + r.width * fx, 0, b.width - 84), y = clamp(r.top - b.top + r.height * fy, 0, b.height - 48);
      c.style.transform = `translate(${x}px,${y}px)`;
    };
    const type = async (c, p, id, ms) => {
      const ch = $$('i', p);
      c.classList.add('live');
      for (let k = 0; k < ch.length; k++) {
        if (id !== run) return;
        ch[k].classList.remove('off');
        if (k % 2 === 0 || k === ch.length - 1) { put(c, ch[k], 1, .72); await wait(ms); }
      }
      c.classList.remove('live');
    };
    const play = async n => {
      const id = ++run, job = jobs[n];
      jobs.forEach((x, i) => { x.classList.toggle('open', i === n); x.classList.remove('framed'); });
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
      if (calm) { job.classList.add('framed'); ok.classList.add('yes'); return; }
      $$('i', job).forEach(c => c.classList.add('off'));
      [me, ai].forEach(c => c.classList.remove('on', 'live')); ok.classList.remove('yes');
      put(ai, board, .82, .3); put(me, board, .5, .5);
      const steps = [
        async () => { await wait(250); me.classList.add('on'); put(me, $('.put p', job), 0, .4); await wait(700); },
        () => type(me, $('.put p', job), id, 46),
        async () => { ai.classList.add('on'); put(me, board, .74, .12); await wait(350); put(ai, $('.get', job), 1, 1); job.classList.add('framed'); await wait(850); put(ai, $('.get p', job), 0, .1); await wait(550); },
        () => type(ai, $('.get p', job), id, 34),
        async () => { put(ai, $('.get', job), .8, .75); await wait(250); put(me, ok, .55, .5); await wait(850); me.classList.add('tap'); ok.classList.add('yes'); await wait(200); me.classList.remove('tap'); await wait(900); put(me, ok, 1.15, .7); }
      ];
      for (const s of steps) { if (id !== run) return; await s(); }
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => play(i));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); const k = (i + d + tabs.length) % tabs.length; tabs[k].focus(); play(k); }
      });
    });
    const see = new IntersectionObserver(e => { if (e[0].isIntersecting) { see.disconnect(); if (!run) play(0); } }, { threshold: .35 });
    see.observe(board);
  }

  /* 전자책: 원통을 돌려요 */
  const drum = $('.drum');
  if (drum && !calm) {
    const ring = $('.ring', drum), cards = $$('li', ring), rows = $$('.rows li'), N = cards.length, S = 360 / N;
    drum.classList.add('spin');
    let ang = 0, goal = null, vel = -.09, held = null, moved = 0, auto = true, R = 0, vis = true;
    const fit = () => {
      const w = clamp(Math.min(innerWidth * .24, drum.offsetHeight * .54), 184, 380);
      R = Math.max(w * 1.6, Math.min(innerWidth * .42, w * 1.9));
      ring.style.setProperty('--w', w + 'px');
      cards.forEach((c, i) => c.style.transform = `rotateY(${i * S}deg) translateZ(${R}px)`);
    };
    fit(); addEventListener('resize', fit);
    const to = i => { auto = false; const base = -i * S; goal = base + Math.round((ang - base) / 360) * 360; };
    drum.addEventListener('pointerdown', e => { held = e.clientX; moved = 0; auto = false; goal = null; vel = 0; });
    addEventListener('pointermove', e => { if (held === null) return; const d = e.clientX - held; held = e.clientX; moved += Math.abs(d); vel = d * .16; ang += vel; }, { passive: true });
    const drop = () => { if (held === null) return; held = null; if (moved > 5) { const n = Math.round((ang + vel * 9) / S); goal = n * S; } };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    cards.forEach((c, i) => $('a', c).addEventListener('click', e => {
      const front = ((Math.round(-ang / S) % N) + N) % N;
      if (moved > 5 || i !== front) { e.preventDefault(); if (moved <= 5) to(i); }
    }));
    rows.forEach((r, i) => { if (i < N) ['pointerenter', 'focusin'].forEach(k => r.addEventListener(k, () => to(i))); });
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(drum);
    const spin = () => {
      requestAnimationFrame(spin);
      if (!vis) return;
      if (goal !== null) ang += (goal - ang) * .09; else if (held === null && auto) ang += vel;
      ring.style.transform = `translateZ(${-R}px) rotateX(-7deg) rotateZ(-5deg) rotateY(${ang}deg)`;
      const front = ((Math.round(-ang / S) % N) + N) % N;
      rows.forEach((r, i) => r.classList.toggle('at', i === front));
    };
    spin();
  }

  /* 스크롤에 물린 것들 */
  const nav = $('.nav'), hero = $('.hero');
  let last = scrollY;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 120); last = y; }
    if (say) {
      const r = say.getBoundingClientRect(), p = clamp((vh * .82 - r.top) / (r.height + vh * .32)), n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    }
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();

  if (!hero) return;
  const net = navigator.connection, slow = net && (net.saveData || /2g/.test(net.effectiveType));
  const show = () => {
    $$('[data-in]', hero).forEach(e => e.classList.add('in'));
    hero.classList.add('live');
  };

  /* 인트로: 한 번 방문에 한 번만 */
  const root = document.documentElement, intro = $('.intro');
  if (!root.classList.contains('introing') || slow) { root.classList.remove('introing'); show(); return; }
  let done = false;
  const leave = () => {
    if (done) return;
    done = true;
    try { sessionStorage.vm = 1; } catch (e) {}
    root.classList.remove('introing');
    intro.hidden = false; intro.classList.add('out');
    show();
    setTimeout(() => intro.remove(), 850);
  };
  const iv = $('video', intro);
  iv.src = 'assets/intro.mp4';
  iv.addEventListener('ended', leave);
  iv.addEventListener('error', leave);
  intro.addEventListener('click', leave);
  addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
  /* 자동 재생이 막히거나 느리면 기다리게 하지 않아요 */
  const guard = setTimeout(leave, 3500);
  iv.addEventListener('playing', () => { clearTimeout(guard); setTimeout(leave, 7000); }, { once: true });
  iv.play().catch(leave);
})();
