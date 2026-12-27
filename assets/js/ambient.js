// Light snowfall. Respects prefers-reduced-motion; pauses in hidden tabs.
import { SITE } from './site-data.js?v=18';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const flakes = Array.from({ length: mobile ? 18 : 40 }, () => {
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

if (SITE.snow) initSnow();
