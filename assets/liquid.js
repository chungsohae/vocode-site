/* 첫 화면: 커서로 휘저으면 대리석 밑에서 브랜드 색 사자가 물결처럼 드러나요 */
window.liquid = (hero, film, img, video) => {
  const cv = film.querySelector('canvas');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const NOISE = `
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
  /* 물감판: 붓 자국을 남기고, 흐르게 하고, 천천히 지워요 */
  const SIM = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 a,b,px;uniform float asp,r,on,time;${NOISE}
    float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float k=clamp(dot(p-a,d)/max(dot(d,d),1e-6),0.,1.);return length(p-a-d*k);}
    void main(){
      vec2 q=u*vec2(asp,1.)*3.2;
      vec2 f=vec2(n(q+vec2(0.,time*.25))-.5,n(q+vec2(7.3,-time*.22))-.5);
      vec2 s=u-f*px*2.6-vec2(0.,px.y*.35);
      float m=texture2D(t,s).r*.6+(texture2D(t,s+vec2(px.x,0.)).r+texture2D(t,s-vec2(px.x,0.)).r+texture2D(t,s+vec2(0.,px.y)).r+texture2D(t,s-vec2(0.,px.y)).r)*.1;
      m=max(0.,m-.0082);
      vec2 k=vec2(asp,1.);
      float d=seg(u*k,a*k,b*k);
      m=max(m,on*smoothstep(r,r*.25,d));
      gl_FragColor=vec4(m,0.,0.,1.);}`;
  const DRAW = `precision highp float;varying vec2 u;uniform sampler2D t,v;uniform vec2 px,sc,of;uniform float asp,time;${NOISE}
    vec3 ramp(float l){vec3 c=mix(vec3(.02,.012,.012),vec3(.30,.02,.05),smoothstep(.02,.24,l));
      c=mix(c,vec3(.83,.13,.25),smoothstep(.2,.52,l));c=mix(c,vec3(.88,.40,.24),smoothstep(.56,.8,l));return mix(c,vec3(.96,.88,.80),smoothstep(.8,1.,l));}
    void main(){
      vec2 e=px*3.;
      float m=texture2D(t,u).r;
      vec2 g=vec2(texture2D(t,u+vec2(e.x,0.)).r-texture2D(t,u-vec2(e.x,0.)).r,texture2D(t,u+vec2(0.,e.y)).r-texture2D(t,u-vec2(0.,e.y)).r);
      float w=m+(n(u*vec2(asp,1.)*7.+time*.18)-.5)*.16*smoothstep(.02,.3,m);
      float k=smoothstep(.30,.345,w);
      float rim=smoothstep(.22,.32,w)*(1.-smoothstep(.34,.5,w));
      vec2 c=vec2(u.x,1.-u.y)*sc+of;
      vec2 bend=vec2(-g.x,g.y)*.05*smoothstep(.04,.3,m)*(1.-smoothstep(.55,1.,m)*.6);
      vec3 top=texture2D(v,c+bend).rgb;
      vec3 low=texture2D(v,c-bend*.6).rgb;
      float l=dot(low,vec3(.3,.59,.11));
      vec3 col=mix(top,ramp(l),k);
      col+=rim*max(0.,dot(clamp(g*4.,-1.,1.),vec2(-.6,.8)))*.22;
      gl_FragColor=vec4(col,1.);}`;
  /* 물감판은 되도록 16비트로 써서 계단 무늬를 없애요 */
  const hf = gl.getExtension('OES_texture_half_float'), fine = hf && gl.getExtension('OES_texture_half_float_linear') && gl.getExtension('EXT_color_buffer_half_float');
  let depth = fine ? hf.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
  const make = fs => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const l = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) { const nm = gl.getActiveUniform(p, i).name; l[nm] = gl.getUniformLocation(p, nm); }
    return { p, l };
  };
  const sim = make(SIM), draw = make(DRAW);
  if (!sim || !draw) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  };
  const pic = tex();
  const load = s => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pic); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); };
  let W, H, sw, sh, pair = [];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = Math.round(film.offsetWidth * d); H = cv.height = Math.round(film.offsetHeight * d);
    sh = 220; sw = Math.max(110, Math.round(sh * W / H));
    pair.forEach(o => { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); });
    pair = [0, 1].map(() => {
      gl.activeTexture(gl.TEXTURE0);
      const t = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, depth, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (depth !== gl.UNSIGNED_BYTE && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { depth = gl.UNSIGNED_BYTE; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, depth, null); }
      return { t, f };
    });
  };
  size(); addEventListener('resize', size);
  load(img);
  let mouse = null, seen = -1e9, from = null, live = true, id = 0, t0 = performance.now(), prev = 0, lag = 16, count = 0, off = false;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; seen = performance.now(); }, { passive: true });
  /* 아무도 만지지 않을 때는 로고 기울기의 빛줄기가 9초마다 한 번 지나가요 */
  const beam = t => {
    const as = W / H, d = [.664, -.748], n = [.748, .664], far = .5 * (as * n[0] + n[1]) + .12, k = (t * 2 - 1) * far;
    const c = [as / 2 + n[0] * k, .5 + n[1] * k];
    return [[(c[0] - d[0] * 3) / as, c[1] - d[1] * 3], [(c[0] + d[0] * 3) / as, c[1] + d[1] * 3]];
  };
  const tick = now => {
    id = 0;
    if (!live) return;
    id = requestAnimationFrame(tick);
    if (now - prev < 14) return;
    /* 느린 기기에서는 끄고 원래 영상만 보여줘요 */
    if (prev && now - prev < 400) { lag = lag * .95 + (now - prev) * .05; if (++count > 90 && lag > 48) { live = false; cv.classList.remove('on'); off = true; return; } }
    prev = now;
    const s = (now - t0) / 1000, idle = now - seen > 2600;
    const ph = (s % 9 - .7) / 3.6, on = idle ? (ph > 0 && ph < 1 ? 1 : 0) : (now - seen < 90 ? 1 : 0);
    let a, at;
    if (idle) { [a, at] = beam(ph); from = null; }
    else { at = mouse; a = from && Math.hypot(at[0] - from[0], at[1] - from[1]) < .45 ? from : at; from = at; }
    gl.viewport(0, 0, sw, sh); gl.useProgram(sim.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pair[0].t); gl.bindFramebuffer(gl.FRAMEBUFFER, pair[1].f);
    gl.uniform1i(sim.l.t, 0); gl.uniform2f(sim.l.px, 1 / sw, 1 / sh); gl.uniform1f(sim.l.asp, W / H); gl.uniform1f(sim.l.time, s);
    gl.uniform2fv(sim.l.a, a); gl.uniform2fv(sim.l.b, at); gl.uniform1f(sim.l.r, idle ? .1 : W < H ? .15 : .18); gl.uniform1f(sim.l.on, on);
    gl.drawArrays(gl.TRIANGLES, 0, 3); pair.reverse();
    if (video.readyState > 1 && !video.paused) load(video);
    const iw = 1600, ih = 914, z = Math.max(W / iw, H / ih), sx = W / (iw * z), sy = H / (ih * z);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(draw.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pair[0].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pic);
    gl.uniform1i(draw.l.t, 0); gl.uniform1i(draw.l.v, 1); gl.uniform2f(draw.l.px, 1 / sw, 1 / sh); gl.uniform1f(draw.l.asp, W / H); gl.uniform1f(draw.l.time, s);
    gl.uniform2f(draw.l.sc, sx, sy); gl.uniform2f(draw.l.of, (1 - sx) * .6, (1 - sy) * .4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cv.classList.add('on');
  };
  cv.addEventListener('webglcontextlost', () => { live = false; cv.classList.remove('on'); });
  id = requestAnimationFrame(tick);
  return on => { if (off || gl.isContextLost()) return; live = on; if (on && !id) id = requestAnimationFrame(tick); };
};
