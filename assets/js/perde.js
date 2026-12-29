// Opening curtain: a theatre curtain in velvet with a gilt fringe; a spot finds the
// name, the drapes part, the valance lifts. Once per visit; a tap or a scroll opens it at once.
(() => {
  const root = document.documentElement;
  const KEY = 'hanifi_perde';
  const force = /[?&]perde=1/.test(location.search);
  try {
    if (!force && (sessionStorage.getItem(KEY) || location.hash || /[?&]taslak/.test(location.search)
      || matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    sessionStorage.setItem(KEY, '1');
  } catch { return; }

  const HOLD = 1500, LIMIT = 2300, OPEN = 2700;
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
      const vec3 GILT = vec3(.80, .66, .43);
      float ease(float a, float b, float x){ return smoothstep(a, b, x); }
      // velvet: dark in the valleys, soft sheen on the shoulders of each fold
      vec3 velvet(float ph, float soft){
        float a = ph + .55 * sin(ph);
        float lit = clamp(.5 + .42 * cos(a) + .13 * cos(a * 2.3 + 1.), 0., 1.);
        float rim = pow(max(0., cos(a - .75)), 6.);
        vec3 c = mix(vec3(.105, .016, .026), vec3(.37, .056, .078), pow(lit, 1.25));
        return c + vec3(.38, .15, .13) * rim * .30 * soft;
      }
      // twisted gold threads
      vec3 fringe(float x, float t){
        float thread = .5 + .5 * sin(x * 1.9 + t * 2.);
        return GILT * (.42 + .62 * thread) * mix(1.1, .62, t);
      }
      void main(){
        vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
        float halfW = size.x * .5, side = p.x < halfW ? 1. : -1.;
        float d = side > 0. ? p.x : size.x - p.x;
        float v = p.y / size.y;
        float fw = clamp(size.x / 11., 34., 92.);

        // --- side drapes: gathered at tie-back height, then carried off
        float o = ease(0., .92, open);
        float busy = sin(3.1416 * o);
        float tie = exp(-pow((v - .60) / .24, 2.));
        float lag = ease(0., 1., v) * .16 * busy;
        float w = halfW * (1. - 1.10 * o + lag) - halfW * .30 * tie * busy
                + busy * 7. * sin(v * 9. - time * 4. + side);
        float squeeze = halfW / max(w, 1.);
        float u = d * squeeze;
        float ph = 6.2832 * u / fw + .55 * sin(v * 3.1 + u * .013) * (1. + busy) + .16 * sin(time * 1.3 + u * .02);
        vec3 c = velvet(ph, 1.);
        float hem = w - d;
        // gold braid along the opening edge and a fringe at the floor
        float braid = 1. - smoothstep(5.5, 6.5, hem);
        braid *= 1. - (1. - ease(0., .2, open)) * exp(-pow((p.y - size.y * .5) / 62., 4.));
        c = mix(c, GILT * (.62 + .38 * sin((p.y + hem * 1.6) * .9)), braid);
        c *= mix(.55, 1., smoothstep(0., 26., abs(hem - 6.) + 26. * braid));
        float foot = size.y - p.y - 5. * cos(ph);
        if (foot < 30.) c = foot > 24. ? GILT * (.75 + .3 * cos(ph)) : fringe(u, 1. - foot / 24.) * (.7 + .4 * cos(ph));
        // gather lines where the cloth is held
        c *= 1. - .30 * tie * busy * (.5 + .5 * sin(u * .32 + v * 26.));
        float a = 1. - smoothstep(-.6, .6, d - w);
        // soft shadow on the page behind the cloth
        float sh = (1. - smoothstep(0., 80., d - w)) * .6 * (1. - o) * step(.002, o);

        // --- house lights: dark, then a follow spot on the name
        float lamp = ease(.05, .75, time);
        vec2 q = (p - vec2(halfW, size.y * .5)) / (min(size.x, size.y) * vec2(.62, .60));
        float spot = exp(-dot(q, q) * 1.25);
        float lightNow = mix(.42 + 1.05 * spot, 1.02, ease(.0, .5, open));
        c *= lightNow * mix(.12, 1., lamp);

        // --- valance: hanging swags, lifted last
        float n = max(2., floor(size.x / 185. + .5));
        float sw = size.x / n;
        float base = clamp(size.y * .105, 62., 104.), drop = clamp(sw * .24, 32., 62.);
        float lift = ease(.42, 1., open) * (base + drop + 60.);
        float sx = fract(p.x / sw) * 2. - 1.;
        float belly = 1. - sx * sx;
        float y = p.y + lift;
        float edge = base + drop * belly + 1.5 * sin(time * 1.6 + p.x * .02);
        float under = y - edge;
        if (under < 24.) {
          float t = clamp(y / edge, 0., 1.);
          // folds of a swag fall in curves from its two ends
          vec3 s = velvet(t * 21. - belly * 2.2, .8) * (.62 + .5 * belly);
          float knot = 1. - smoothstep(.80, .99, abs(sx));
          s *= mix(.55, 1., knot);
          if (under > -7.) s = GILT * (.70 + .30 * sin(p.x * .9)) * (.75 + .3 * belly);
          if (under > 0.) s = fringe(p.x, under / 24.) * (.72 + .3 * belly);
          s *= mix(.16, 1., lamp) * (.72 + .55 * spot + .25 * belly);
          float cover = 1. - smoothstep(22.8, 24., under);
          c = mix(c, s, cover); a = max(a, cover);
        } else {
          float shade = 1. - smoothstep(24., 78., under);
          c *= 1. - .55 * shade;
          sh = max(sh, .4 * shade * (1. - ease(.5, .95, open)));
        }
        float alpha = a + sh * (1. - a);
        gl_FragColor = vec4(c * a, alpha);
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
      let dpr = Math.min(window.devicePixelRatio || 1, 1.5), last = 0, slow = 0;
      draw = (open, time) => {
        // slow phone: draw fewer pixels instead of fewer frames
        if (last && time - last > 0.03 && ++slow === 6) dpr = Math.min(dpr, 0.8);
        last = time;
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

  if (!draw) box.classList.add('is-plain');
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
