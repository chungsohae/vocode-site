(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* 등장 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('[data-in]').forEach(e => { if (!e.closest('.hero')) io.observe(e); });

  /* 카드 묶음 */
  $$('.self,.offer,.proof,.ways,.covers').forEach(g => $$('.job,article,li', g).forEach((e, i) => { e.classList.add('step'); e.style.setProperty('--i', i); io.observe(e); }));

  /* 첫 화면의 주요 버튼 하나만 커서에 살짝 끌려와요 */
  const pull = $('.hero .btn:not(.line)');
  if (pull && !calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    pull.classList.add('pull');
    const box = pull.parentElement;
    addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect(), w = pull.offsetWidth, h = pull.offsetHeight;
      const x = e.clientX - (r.left + pull.offsetLeft - box.offsetLeft + w / 2), y = e.clientY - (r.top + h / 2);
      const near = Math.abs(x) < w / 2 + 72 && Math.abs(y) < h / 2 + 72;
      pull.style.transform = near ? `translate(${clamp(x * .06, -6, 6).toFixed(1)}px,${clamp(y * .1, -5, 5).toFixed(1)}px)` : '';
    }, { passive: true });
  }

  /* 스크롤하면 켜지는 문장: 낱말로 쪼개요 */
  const say = $('.say p');
  let words = [];
  if (say) {
    say.innerHTML = say.innerHTML.split(/(<br\s*\/?>|\s+)/).map(w => /^(\s*|<br.*)$/.test(w) ? w : `<i>${w}</i>`).join('');
    words = $$('i', say);
  }

  /* 직접: 하나씩 펼치기 */
  $$('.job > button').forEach(b => b.addEventListener('click', () => {
    const job = b.parentElement, open = !job.classList.contains('open');
    $$('.job').forEach(j => { const on = j === job && open; j.classList.toggle('open', on); $('button', j).setAttribute('aria-expanded', on); });
  }));

  /* 스크롤에 물린 것들 */
  const nav = $('.nav'), turn = $('.turn'), hero = $('.hero');
  const bars = $$('.turn .bars i'), A = $('.turn .a'), B = $('.turn .b');
  const zones = $$('[data-zone]');
  let last = scrollY;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 120); last = y; }
    let zone = zones[0];
    zones.forEach(z => { if (z.getBoundingClientRect().top <= 40) zone = z; });
    let tone = zone && zone.dataset.zone;
    if (say) {
      const r = say.getBoundingClientRect(), p = clamp((vh * .82 - r.top) / (r.height + vh * .32)), n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    }
    if (turn) {
      const r = turn.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh));
      bars.forEach((b, i) => { const s = +b.dataset.at; b.style.transform = `scaleX(${ease(clamp((p - s) / .2))})`; });
      A.style.opacity = 1 - clamp((p - .1) / .09);
      B.style.opacity = clamp((p - .6) / .12);
      B.style.transform = `translateY(${(1 - ease(clamp((p - .6) / .2))) * 40}px)`;
      if (zone === turn) tone = p > .5 ? 'black' : 'paper';
    }
    nav.classList.toggle('on-paper', tone === 'paper');
    nav.classList.toggle('on-black', tone === 'black');
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();

  /* 첫 화면: 대리석 사자. 스크롤하면 천천히 뒤로 물러나요 */
  if (!hero) return;
  const net = navigator.connection, slow = net && (net.saveData || /2g/.test(net.effectiveType));
  const film = $('.film', hero);
  if (!calm) {
    const move = () => { if (scrollY < innerHeight) film.style.transform = `translateY(${scrollY * .22}px)`; };
    addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
  }
  const show = () => {
    $$('[data-in]', hero).forEach(e => e.classList.add('in'));
    hero.classList.add('live');
    if (calm || slow) return;
    const v = $('video', hero);
    v.src = v.dataset.src;
    v.addEventListener('playing', () => v.classList.add('on'), { once: true });
    v.play().catch(() => {});
    new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(hero);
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
