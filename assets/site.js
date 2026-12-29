(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* 등장 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('[data-in]').forEach(e => io.observe(e));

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
  const bars = $$('.turn .bars i'), A = $('.turn .a'), B = $('.turn .b'), real = $('.turn video');
  const zones = $$('[data-zone]');
  let last = scrollY, heroP = 0;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 120); last = y; }
    let zone = zones[0];
    zones.forEach(z => { if (z.getBoundingClientRect().top <= 40) zone = z; });
    let tone = zone && zone.dataset.zone;
    heroP = hero ? clamp(y / vh) : 0;
    if (say) {
      const r = say.getBoundingClientRect(), p = clamp((vh * .82 - r.top) / (r.height + vh * .32)), n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    }
    if (turn) {
      const r = turn.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh));
      bars.forEach((b, i) => { const s = +b.dataset.at; b.style.transform = `scaleX(${ease(clamp((p - s) / .2))})`; });
      A.style.opacity = 1 - clamp((p - .1) / .09);
      B.style.opacity = clamp((p - .62) / .14);
      B.style.transform = `translateY(${(1 - ease(clamp((p - .62) / .2))) * 40}px)`;
      turn.style.setProperty('--end', clamp((p - .5) / .2));
      real.style.opacity = clamp((p - .5) / .2);
      real.style.transform = `scale(${1.12 - .12 * clamp((p - .5) / .5)})`;
      if (p > .2 && r.bottom > 0 && real.paused && !calm) { if (!real.src) real.src = real.dataset.src; real.play().catch(() => {}); }
      if ((p <= .2 || r.bottom < 0) && !real.paused) real.pause();
      if (zone === turn) tone = p > .5 ? 'black' : 'paper';
    }
    nav.classList.toggle('on-paper', tone === 'paper');
    nav.classList.toggle('on-black', tone === 'black');
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();

  /* 첫 화면: 사자 영상을 로고의 사선 결로 새겨서 그려요 */
  if (!hero) return;
  const cv = $('canvas', hero), pic = $('.pic', hero);
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `precision highp float;
uniform vec2 R,M,F,D;uniform float T,I,S,P,L;uniform sampler2D X;
const float A=.8447;
vec3 lion(vec2 q){vec2 u=(q-F)/D+.5;vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);
  return texture2D(X,clamp(u,0.,1.)).rgb*e.x*e.y;}
void main(){
  vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/P;
  vec2 dir=vec2(cos(A),sin(A)),nor=vec2(-dir.y,dir.x);
  float pitch=S,along=dot(q,dir),across=dot(q,nor);
  float id=floor(across/pitch),f=fract(across/pitch)-.5;
  float m=length(q-M);
  float lens=exp(-m*m/(2.*L*L));
  float w=fract(sin(id*91.7)*4375.5);
  float shift=(1.-I)*(420.+900.*w);
  vec2 c=(id+.5)*pitch*nor+(along-shift)*dir;
  vec3 k=lion(c);
  float l=dot(k,vec3(.4,.42,.18));
  float t=pow(clamp(l*1.75,0.,1.),.62);
  float sweep=exp(-pow((fract(T*.055+w*.05)*3200.-900.-along)/190.,2.))*.55;
  float half_=t*.47;
  float aa=.75/(pitch*P);
  float line=smoothstep(half_+aa,half_-aa,abs(f))*smoothstep(.13,.34,t);
  vec3 ink=mix(vec3(.827,.129,.247),vec3(1.,.60,.40),smoothstep(.04,.34,l));
  ink=mix(ink,vec3(1.,.86,.74),smoothstep(.4,.85,l));
  vec3 cut=ink*line*(.8+sweep*1.4+l*.5);
  vec3 real=lion(q)*1.25;
  cut/=max(1.,max(cut.r,max(cut.g,cut.b)));real/=max(1.,real.r);
  vec3 col=mix(cut,real,clamp(lens*1.15,0.,1.)*I);
  col+=vec3(.0196,.0157,.0157);
  gl_FragColor=vec4(col*smoothstep(0.,.35,I),1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = { R: U('R'), M: U('M'), F: U('F'), T: U('T'), I: U('I'), S: U('S'), D: U('D'), P: U('P'), L: U('L') };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const put = src => { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return true; } catch (e) { return false; } };

  let W, H, dpr, vid = null, vt = -1, seen = true, t0 = 0, mx = -999, my = -999, tx = -999, ty = -999;
  function size() {
    W = hero.clientWidth; H = hero.clientHeight; dpr = Math.min(devicePixelRatio || 1, W < 861 ? 2 : 1.75);
    cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height);
  }
  function draw(now) {
    if (vid && vid.readyState >= 2 && vid.currentTime !== vt) { vt = vid.currentTime; put(vid); }
    const phone = W < 861;
    /* 폰은 얼굴을 위쪽에 크게, PC는 화면 전체에 */
    const h = phone ? Math.max(H * .66, W * 1.25) : Math.max(H * 1.1, W * .575), w = h * 1.75;
    const cx = phone ? W * .5 - .13 * w : Math.min(w * .5 - W * .05, W * .967 - .345 * w), cy = phone ? H * .345 : H * .46;
    const i = calm ? 1 : ease(clamp((now - t0) / 2200));
    /* 손을 대지 않으면 빛이 얼굴 위를 천천히 돌아요 */
    const t = now / 1000, free = tx < -900;
    const gx = free ? cx + w * (.13 + .1 * Math.sin(t * .31)) : tx, gy = free ? cy + h * (-.02 + .2 * Math.sin(t * .47 + 1)) : ty;
    if (mx < -900) { mx = gx; my = gy; }
    mx += (gx - mx) * (free ? .03 : .09); my += (gy - my) * (free ? .03 : .09);
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.P, dpr); gl.uniform2f(u.M, mx, my);
    gl.uniform2f(u.F, cx, cy + heroP * H * .18); gl.uniform1f(u.L, phone ? 95 : 185); gl.uniform1f(u.T, calm ? 6 : now / 1000); gl.uniform1f(u.I, i);
    gl.uniform1f(u.S, (phone ? 4.6 : 6.4) + heroP * 14);
    gl.uniform2f(u.D, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { if (seen) draw(now); requestAnimationFrame(loop); }
  const start = () => {
    if (!put(pic)) return;
    size(); t0 = performance.now(); hero.classList.add('live'); draw(t0);
    if (calm) { addEventListener('resize', () => { size(); draw(t0 + 9e3); }); draw(t0 + 9e3); return; }
    addEventListener('resize', size); requestAnimationFrame(loop);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (vid) seen ? vid.play().catch(() => {}) : vid.pause(); }).observe(hero);
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { tx = ty = -999; });
    const net = navigator.connection;
    if (net && (net.saveData || /2g/.test(net.effectiveType))) return;
    const v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = hero.dataset.video;
    v.addEventListener('playing', () => { vid = v; }, { once: true });
    v.play().catch(() => {});
  };
  pic.complete && pic.naturalWidth ? start() : pic.addEventListener('load', start, { once: true });
})();
