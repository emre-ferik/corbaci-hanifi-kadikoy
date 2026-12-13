import { LANGUAGES, UI_STRINGS } from './i18n.js?v=9';

let currentLang = 'tr';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
} catch {
  // Ignore storage restrictions
}

const t = (key) => UI_STRINGS[currentLang]?.[key] ?? UI_STRINGS.tr[key] ?? '';

function updateLiveStatus() {
  const pill = document.querySelector('[data-live-status]');
  const label = document.querySelector('[data-live-status-text]');
  if (!pill || !label) return;

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const totalMinutes = hour * 60 + minute;
    const isClosed = totalMinutes >= 210 && totalMinutes < 510;

    pill.classList.toggle('is-closed', isClosed);
    label.textContent = isClosed ? t('closedNow') : t('openNow');
  } catch {
    label.textContent = '08:30–03:30';
  }
}

function applyLanguage(lang) {
  const meta = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  currentLang = meta.code;
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;

  try {
    localStorage.setItem('hanifi_lang', currentLang);
  } catch {
    // Ignore
  }

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.langBtn === currentLang ? 'true' : 'false');
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = t(el.dataset.i18n);
    if (!val) return;
    if (el.dataset.i18nHtml === 'true') el.innerHTML = val;
    else el.textContent = val;
  });

  const waNote = document.getElementById('wa-note');
  if (waNote) waNote.placeholder = t('waNotePh');

  document.querySelectorAll('[data-menu-link]').forEach((a) => {
    a.href = `menu.html?lang=${currentLang}`;
  });
  document.querySelectorAll('[data-menu-hash]').forEach((a) => {
    a.href = `menu.html?lang=${currentLang}${a.dataset.menuHash}`;
  });
  document.querySelectorAll('[data-qr-link]').forEach((a) => {
    a.href = `qr-menu.html?lang=${currentLang}`;
  });

  updateLiveStatus();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

// Lazy video loading: no video bytes are fetched until the element is near the
// viewport. Phones (<=820px) get lighter "-mobile" encodes. Videos auto-pause
// when scrolled away and resume when back, unless the visitor paused them.
// Data Saver / reduced motion: poster only, video loads on tap.
const MOBILE_MQ = window.matchMedia('(max-width: 820px)');

function ensureVideoSrc(v) {
  if (v.dataset.loaded) return;
  const mobile = v.dataset.srcMobile;
  v.src = MOBILE_MQ.matches && mobile ? mobile : v.dataset.src;
  v.dataset.loaded = '1';
}

function playVideo(v) {
  ensureVideoSrc(v);
  return v.play().catch(() => {});
}

function initVideos() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const autoPlayAllowed = !prefersReduced && !saveData;

  const lazyVideos = Array.from(document.querySelectorAll('video[data-src]'));
  const inView = new WeakMap();

  // Visitor-initiated pause/play is remembered so scrolling doesn't override it
  const setUserPaused = (v, paused) => {
    if (paused) v.dataset.userPaused = '1';
    else delete v.dataset.userPaused;
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          inView.set(v, entry.isIntersecting);
          if (entry.isIntersecting) {
            if (autoPlayAllowed && !v.dataset.userPaused) playVideo(v);
          } else if (!v.paused) {
            v.pause();
          }
        });
      },
      { rootMargin: '200px 0px', threshold: 0 }
    );
    lazyVideos.forEach((v) => io.observe(v));
  } else if (autoPlayAllowed) {
    lazyVideos.forEach((v) => playVideo(v));
  }

  // Single Hero intro video + live 2px gold progress bar + pause/play toggle
  const heroVideo = document.getElementById('hero-main-video');
  const heroPauseBtn = document.getElementById('hero-pause-btn');
  const progressFill = document.getElementById('hero-progress-fill');

  if (heroVideo) {
    const syncHeroBtn = () => {
      if (!heroPauseBtn) return;
      heroPauseBtn.textContent = heroVideo.paused ? '▶' : '❚❚';
      heroPauseBtn.setAttribute('aria-label', heroVideo.paused ? 'Videoyu oynat' : 'Videoyu duraklat');
    };

    syncHeroBtn();
    heroVideo.addEventListener('play', syncHeroBtn);
    heroVideo.addEventListener('pause', syncHeroBtn);

    heroVideo.addEventListener('timeupdate', () => {
      if (progressFill && heroVideo.duration) {
        progressFill.style.width = `${(heroVideo.currentTime / heroVideo.duration) * 100}%`;
      }
    });

    heroPauseBtn?.addEventListener('click', () => {
      if (heroVideo.paused) {
        setUserPaused(heroVideo, false);
        playVideo(heroVideo);
      } else {
        setUserPaused(heroVideo, true);
        heroVideo.pause();
      }
      syncHeroBtn();
    });
  }

  // 5-square horizontal video row controls (individual click + master pause/play)
  const squareCards = Array.from(document.querySelectorAll('[data-square-video]'));
  const masterBtn = document.getElementById('strip-pause-all');
  let allPaused = !autoPlayAllowed;

  const syncSquare = (card) => {
    const v = card.querySelector('video');
    const indicator = card.querySelector('.video-square-state');
    if (v && indicator) indicator.textContent = v.paused ? '▶' : '❚❚';
  };

  squareCards.forEach((card) => {
    const v = card.querySelector('video');
    if (!v) return;
    syncSquare(card);
    v.addEventListener('play', () => syncSquare(card));
    v.addEventListener('pause', () => syncSquare(card));

    const toggle = () => {
      if (v.paused) {
        setUserPaused(v, false);
        playVideo(v);
      } else {
        setUserPaused(v, true);
        v.pause();
      }
      syncSquare(card);
    };

    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  if (masterBtn) {
    const syncMaster = () => {
      masterBtn.textContent = allPaused ? '▶ Oynat' : '❚❚ Duraklat';
    };
    syncMaster();
    masterBtn.addEventListener('click', () => {
      allPaused = !allPaused;
      squareCards.forEach((card) => {
        const v = card.querySelector('video');
        if (!v) return;
        setUserPaused(v, allPaused);
        if (allPaused) v.pause();
        else if (inView.get(v) !== false) playVideo(v);
        syncSquare(card);
      });
      syncMaster();
    });
  }
}

function initWhatsApp() {
  const waDialog = document.getElementById('wa-dialog');
  if (!waDialog) return;

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = waDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressed = false;
    waDialog.addEventListener('pointerdown', (e) => { pressed = outside(e); });
    waDialog.addEventListener('pointerup', (e) => { if (pressed && outside(e)) waDialog.close(); });
  }

  document.querySelectorAll('[data-open-wa]').forEach((btn) => {
    btn.addEventListener('click', () => waDialog.showModal());
  });

  document.getElementById('wa-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const guests = document.getElementById('wa-guests')?.value || '2';
    const time = document.getElementById('wa-time')?.value || '';
    const note = document.getElementById('wa-note')?.value?.trim() || '';
    const parts = ['Merhaba Çorbacı Hanifi Kadıköy,', `${guests} kişi için bilgi/masa müsaitliği sormak istiyorum.`];
    if (time) parts.push(`Tahmini saat: ${time}`);
    if (note) parts.push(`Not: ${note}`);
    window.open(`https://wa.me/905314367427?text=${encodeURIComponent(parts.join(' '))}`, '_blank', 'noopener,noreferrer');
    waDialog.close();
  });
}

function initHeaderAndReveal() {
  const header = document.querySelector('.site-header');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const nodes = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-visible'));
    return;
  }

  const revealVisible = () => {
    const cutoff = window.innerHeight * 0.96;
    nodes.forEach((n) => {
      if (!n.classList.contains('is-visible') && n.getBoundingClientRect().top <= cutoff) {
        n.classList.add('is-visible');
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  nodes.forEach((n) => observer.observe(n));
  window.addEventListener('scroll', revealVisible, { passive: true });
  revealVisible();
}

document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.langBtn));
});

document.querySelector('[data-copy-address]')?.addEventListener('click', async () => {
  const addr = 'Caferağa Mahallesi, Güneşli Bahçe Sok. No: 18, 34710 Kadıköy / İstanbul';
  try {
    await navigator.clipboard.writeText(addr);
    showToast(t('copiedToast'));
  } catch {
    showToast(addr);
  }
});

document.querySelector('[data-print-qr]')?.addEventListener('click', () => window.print());

function initBackgroundMusic() {
  const audio = document.getElementById('bg-music');
  const toggleBtn = document.getElementById('bg-music-toggle');
  if (!audio || !toggleBtn) return;

  // Off by default: the mp3 is only downloaded when the visitor taps the button
  audio.volume = 0.07;

  const syncUI = (playing) => {
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.classList.toggle('is-muted', !playing);
    toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    const lbl = playing ? 'Müziği kapat' : 'Müziği aç';
    toggleBtn.setAttribute('aria-label', lbl);
    toggleBtn.setAttribute('title', lbl);
  };

  toggleBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!audio.paused) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        syncUI(false);
      }
    }
  });

  audio.addEventListener('play', () => syncUI(true));
  audio.addEventListener('pause', () => syncUI(false));
  syncUI(false);
}

initBackgroundMusic();
initVideos();
initWhatsApp();
initHeaderAndReveal();
applyLanguage(currentLang);
