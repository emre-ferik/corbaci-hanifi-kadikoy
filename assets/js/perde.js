// Opening curtain: a dark kutnu cloth (Antep's striped silk) covers the first view and
// draws aside. Once per visit; a tap or a scroll opens it at once.
(() => {
  const root = document.documentElement;
  const KEY = 'hanifi_perde';
  const force = /[?&]perde=1/.test(location.search);
  try {
    if (!force && (sessionStorage.getItem(KEY) || location.hash || /[?&]taslak/.test(location.search)
      || matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    sessionStorage.setItem(KEY, '1');
  } catch { return; }

  const HOLD = 1000, LIMIT = 2000, OPEN = 2100;
  const born = performance.now();
  const box = document.createElement('div');
  box.className = 'perde';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<canvas></canvas><div class="perde-etiket"><b>Çorbacı Hanifi</b><span>Gaziantep · Kadıköy</span></div>';
  document.body.prepend(box);
  root.classList.add('perde-kapali');

  const canvas = box.firstChild;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  let draw = null;

  if (gl) {
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 size; uniform float dpr, open, time;
      vec3 band(vec3 c, vec3 next, float s, float at, float aa){ return mix(c, next, smoothstep(at - aa, at + aa, s)); }
      vec3 cloth(float x, float y, float aa){
        float s = mod(x, 66.);
        vec3 silk = vec3(.150,.116,.090), deep = vec3(.092,.072,.058), gold = vec3(.788,.682,.510);
        vec3 c = silk;
        c = band(c, gold * .8, s, 24., aa); c = band(c, deep, s, 25.2, aa);
        c = band(c, gold * .8, s, 40.8, aa); c = band(c, silk, s, 42., aa);
        float fine = clamp(1.6 - aa * .5, 0., 1.);
        float gem = abs(s - 33.) / 5. + abs(fract(y / 26.) - .5) * 3.2;
        c = mix(c, gold, (1. - smoothstep(.55, .8, gem)) * step(25.2, s) * step(s, 40.8) * .85 * fine);
        return c * (.95 + .05 * sin(y * 3.1416));
      }
      void main(){
        vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
        float halfW = size.x * .5, side = p.x < halfW ? 1. : -1.;
        float d = side > 0. ? p.x : size.x - p.x;
        float v = p.y / size.y;
        // the top is pulled first, the hem follows
        float o = clamp(open * 1.35 - .35 * smoothstep(0., 1., v), 0., 1.);
        o = o * o * (3. - 2. * o);
        float busy = o * (1. - o) * 4.;
        float w = halfW * (1. - 1.06 * o) + busy * 11. * sin(v * 7. - time * 5. + side);
        if (d > w) {
          float sh = (1. - smoothstep(0., 60., d - w)) * .55 * (1. - o) * step(.002, o);
          gl_FragColor = vec4(0., 0., 0., sh);
          return;
        }
        float squeeze = halfW / max(w, 1.);
        float u = d * squeeze;
        float amp = .22 + .78 * min(1., o * 2.2);
        float ph = u / 21. + .7 * sin(v * 2.6 + u * .011) + time * .5 * side;
        float ph2 = u / 47. + v * 1.4 - time * .35;
        float x = u + amp * (7. * sin(ph) + 6. * sin(ph2));
        vec3 c = cloth(x, p.y + 5. * amp * cos(ph), .95 * squeeze);
        float light = .86 + amp * (.34 * cos(ph) + .16 * cos(ph2));
        c *= light;
        c += vec3(1., .93, .78) * pow(max(0., cos(ph - .5)), 9.) * .13 * amp;
        vec3 gilt = vec3(.80, .69, .51);
        // brass trim along the opening edge
        float hem = (w - d);
        c = mix(gilt * (.8 + .3 * cos(ph)), c, smoothstep(4., 5., hem));
        c *= mix(.72, 1., smoothstep(0., 34., hem + 34. * (1. - min(1., o * 8.))));
        c *= 1. - .35 * pow(abs(v - .5) * 2., 3.);
        gl_FragColor = vec4(c, 1.);
      }`));
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const spot = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(spot);
      gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
      const at = (n) => gl.getUniformLocation(prog, n);
      const uSize = at('size'), uDpr = at('dpr'), uOpen = at('open'), uTime = at('time');
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      draw = (open, time) => {
        const w = box.clientWidth, h = box.clientHeight;
        const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; gl.viewport(0, 0, cw, ch); }
        gl.uniform2f(uSize, w, h);
        gl.uniform1f(uDpr, dpr);
        gl.uniform1f(uOpen, open);
        gl.uniform1f(uTime, time);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  }

  let ready = false, started = 0, done = false;
  const finish = () => {
    if (done) return;
    done = true;
    root.classList.remove('perde-kapali', 'perde-aciliyor');
    ['scroll', 'keydown'].forEach((e) => removeEventListener(e, start));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    box.remove();
  };
  function start() {
    if (started || done) return;
    started = performance.now();
    root.classList.remove('perde-kapali');
    root.classList.add('perde-aciliyor');
    box.classList.add(draw ? 'is-open' : 'is-fade');
    if (!draw) setTimeout(finish, 700);
  }
  box.addEventListener('click', start);
  ['scroll', 'keydown'].forEach((e) => addEventListener(e, start, { passive: true }));

  // Open once the first picture behind the cloth is there.
  const poster = new Image();
  poster.onload = poster.onerror = () => { ready = true; };
  poster.src = 'assets/video/hero-mutfak-poster.webp?v=1';

  const tick = (now) => {
    if (done) return;
    const age = now - born;
    if (!started && ((ready && age > HOLD) || age > LIMIT)) start();
    const open = started ? Math.max(0, Math.min(1, (now - started) / OPEN)) : 0;
    draw?.(open, age / 1000);
    if (draw && !box.classList.contains('is-drawn')) box.classList.add('is-drawn');
    if (draw && open >= 1) finish();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  setTimeout(() => { start(); setTimeout(finish, OPEN + 600); }, 4000);
})();
