// Ambient motion for the "Gece & Pirinç" theme: hero embers, card spotlight,
// header scroll progress. Respects prefers-reduced-motion; pauses off-screen.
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

function initSpotlight() {
  if (!window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.pillar-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function initEmbers() {
  const hero = document.querySelector('.hero');
  if (!hero || reduced) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-embers';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, raf = 0, visible = true;
  const count = window.innerWidth < 820 ? 16 : 30;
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

  const tick = (t) => {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.vy;
      p.x += p.vx + Math.sin(t / 1800 + p.phase) * 0.18;
      const fade = Math.max(0, Math.min(1, p.y / h)) * p.life;
      const flicker = 0.75 + Math.sin(t / 260 + p.phase * 3) * 0.25;
      const a = fade * flicker;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `hsla(${p.hue}, 90%, 70%, ${a})`);
      g.addColorStop(1, `hsla(${p.hue}, 90%, 50%, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
      if (p.y < -10) spawn(p, false);
    }
    raf = visible ? requestAnimationFrame(tick) : 0;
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

initScrollProgress();
initSpotlight();
initEmbers();
