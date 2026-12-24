// Ambient motion for the "Gece & Pirinç" theme: hero embers and
// header scroll progress. Respects prefers-reduced-motion; pauses off-screen.
import { SITE } from './site-data.js?v=17';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initScrollProgress() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.style.setProperty('--scroll', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

function initEmbers() {
  const hero = document.querySelector('.stage');
  if (!hero || reduced) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-embers';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const mobile = window.innerWidth < 820;
  const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, raf = 0, visible = true;
  const count = mobile ? 12 : 26;
  const parts = [];

  const spawn = (p, initial) => {
    p.x = Math.random() * w;
    p.y = initial ? Math.random() * h : h + 10;
    p.r = 0.6 + Math.random() * 1.8;
    p.vy = 0.15 + Math.random() * 0.45;
    p.vx = (Math.random() - 0.5) * 0.15;
    p.phase = Math.random() * Math.PI * 2;
    p.life = 0.35 + Math.random() * 0.55;
    p.hue = Math.random() < 0.7 ? 32 : 14;
  };

  const resize = () => {
    const r = hero.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // Pre-render one glow sprite per hue; drawing images is far cheaper than
  // building a radial gradient for every particle on every frame.
  const sprite = (hue) => {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const c = s.getContext('2d');
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, `hsla(${hue}, 90%, 72%, 1)`);
    g.addColorStop(1, `hsla(${hue}, 90%, 50%, 0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    return s;
  };
  const sprites = { 32: sprite(32), 14: sprite(14) };
  let last = 0;

  const tick = (t) => {
    raf = visible ? requestAnimationFrame(tick) : 0;
    if (t - last < 33) return; // ~30 fps is plenty for slow embers
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.vy * 2;
      p.x += p.vx * 2 + Math.sin(t / 1800 + p.phase) * 0.36;
      const fade = Math.max(0, Math.min(1, p.y / h)) * p.life;
      const flicker = 0.75 + Math.sin(t / 260 + p.phase * 3) * 0.25;
      ctx.globalAlpha = fade * flicker;
      const size = p.r * 8;
      ctx.drawImage(sprites[p.hue], p.x - size / 2, p.y - size / 2, size, size);
      if (p.y < -10) spawn(p, false);
    }
    ctx.globalAlpha = 1;
  };

  resize();
  for (let i = 0; i < count; i++) { const p = {}; spawn(p, true); parts.push(p); }
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  });
  raf = requestAnimationFrame(tick);
}

// Light snowfall behind the page content (one fixed canvas, ~30 fps).
// Switched on and off from the panel (site.json: snow).
function initSnow() {
  if (reduced) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const mobile = window.innerWidth < 820;
  const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, raf = 0, last = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (Math.round(r.width) === w && Math.round(r.height) === h) return;
    w = Math.round(r.width); h = Math.round(r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const flake = document.createElement('canvas');
  flake.width = flake.height = 24;
  const f = flake.getContext('2d');
  const g = f.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, 'rgba(255, 252, 246, 1)');
  g.addColorStop(0.45, 'rgba(255, 252, 246, 0.75)');
  g.addColorStop(1, 'rgba(255, 252, 246, 0)');
  f.fillStyle = g;
  f.fillRect(0, 0, 24, 24);

  // depth 0 = far (small, slow, faint), 1 = near
  const flakes = Array.from({ length: mobile ? 32 : 80 }, () => {
    const depth = Math.random() ** 1.6;
    return {
      x: Math.random() * w, y: Math.random() * h,
      size: 3 + depth * 6, vy: 14 + depth * 30, sway: 6 + depth * 12,
      alpha: 0.3 + depth * 0.45, phase: Math.random() * Math.PI * 2
    };
  });

  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    if (t - last < 32) return;
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const p of flakes) {
      p.y += p.vy * dt;
      p.x += Math.sin(t / 1900 + p.phase) * p.sway * dt;
      if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(flake, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  };
  window.addEventListener('resize', () => {
    const ow = w, oh = h;
    resize();
    if (ow && oh) for (const p of flakes) { p.x *= w / ow; p.y *= h / oh; }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(tick);
  });
  raf = requestAnimationFrame(tick);
}

initScrollProgress();
initEmbers();
if (SITE.snow) initSnow();
