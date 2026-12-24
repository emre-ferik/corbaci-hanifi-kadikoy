import { LANGUAGES, UI_STRINGS, DISH_NAMES, CATEGORY_LABELS } from './i18n.js?v=16';
import { MENU_CATEGORIES } from './menu-data.js?v=16';

let currentLang = 'tr';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
} catch {
  // Ignore storage restrictions
}

const t = (key) => UI_STRINGS[currentLang]?.[key] ?? UI_STRINGS.tr[key] ?? '';

// Open 08:00; closes 02:00 for Mon–Fri evenings, 04:00 for Sat–Sun evenings.
// After midnight the shop still runs on the previous day's hours. day: 0 = Sunday.
function shopStatus(day, minutes) {
  const shopDay = minutes < 8 * 60 ? (day + 6) % 7 : day;
  const closeHour = shopDay === 0 || shopDay === 6 ? 4 : 2;
  return { isOpen: minutes >= 8 * 60 || minutes < closeHour * 60, closes: `0${closeHour}:00` };
}

function updateLiveStatus() {
  const pills = document.querySelectorAll('[data-live-status]');
  const setAll = (text, isClosed) => pills.forEach((pill) => {
    pill.classList.toggle('is-closed', isClosed);
    const label = pill.querySelector('[data-live-status-text]');
    if (label) label.textContent = text;
  });

  // Istanbul time as a plain Date, read through its UTC getters.
  const now = new Date(Date.now() + 3 * 3600 * 1000);
  const { isOpen, closes } = shopStatus(now.getUTCDay(), now.getUTCHours() * 60 + now.getUTCMinutes());
  setAll(isOpen ? t('openNow').replace('{c}', closes) : t('closedNow'), !isOpen);
}

// Signature dishes on the home page. Names, photos and prices come from
// menu-data.js; each card opens that dish's row on the menu page.
const PICKS = [
  ['Adana Kebap', 'yemek-adana-kebap'],
  ['Beyran', 'yemek-beyran'],
  ['Antep Lahmacunu', 'yemek-antep-lahmacunu'],
  ['Antep Yuvalama', 'yemek-antep-yuvalama'],
  ['Başpınar Lahmacunu', 'yemek-baspinar-lahmacunu']
];

function renderPicks() {
  const grid = document.getElementById('picks-grid');
  if (!grid) return;
  grid.replaceChildren();
  const items = MENU_CATEGORIES.flatMap((c) => c.items);
  for (const [name, id] of PICKS) {
    const item = items.find((i) => i.name === name && i.img);
    if (!item) continue;
    const card = document.createElement('a');
    card.className = 'pick';
    card.href = `menu.html?lang=${currentLang}#${id}`;
    const img = document.createElement('img');
    Object.assign(img, { src: item.img, alt: '', width: 640, height: 640, loading: 'lazy', decoding: 'async' });
    const title = document.createElement('span');
    title.className = 'pick-name';
    title.textContent = currentLang === 'tr' ? name : (DISH_NAMES[name]?.[currentLang] || name);
    const price = document.createElement('span');
    price.className = 'pick-price';
    price.textContent = `${new Intl.NumberFormat('tr-TR').format(item.price)} ₺`;
    const text = document.createElement('span');
    text.className = 'pick-text';
    text.append(title, price);
    card.append(img, text);
    grid.appendChild(card);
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

  document.querySelectorAll('[data-lang-select]').forEach((sel) => { sel.value = currentLang; });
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

  document.querySelectorAll('[data-cat-label]').forEach((a) => {
    a.textContent = CATEGORY_LABELS[a.dataset.catLabel]?.[currentLang]?.[0] ?? a.textContent;
  });

  renderPicks();
  updateLiveStatus();
  document.dispatchEvent(new CustomEvent('hanifi:lang'));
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

function initVideos() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Single Hero intro video + live 2px gold progress bar + pause/play toggle
  const heroVideo = document.getElementById('hero-main-video');
  const heroPauseBtn = document.getElementById('hero-pause-btn');
  const progressFill = document.getElementById('hero-progress-fill');

  if (heroVideo) {
    const syncHeroBtn = () => {
      if (!heroPauseBtn) return;
      heroPauseBtn.classList.toggle('is-paused', heroVideo.paused);
      heroPauseBtn.setAttribute('aria-label', heroVideo.paused ? t('stripPlay') : t('stripPause'));
    };

    if (prefersReduced) heroVideo.pause();
    syncHeroBtn();
    heroVideo.addEventListener('play', syncHeroBtn);
    heroVideo.addEventListener('pause', syncHeroBtn);

    heroVideo.addEventListener('timeupdate', () => {
      if (progressFill && heroVideo.duration) {
        progressFill.style.width = `${(heroVideo.currentTime / heroVideo.duration) * 100}%`;
      }
    });

    heroPauseBtn?.addEventListener('click', () => {
      if (heroVideo.paused) heroVideo.play().catch(() => {});
      else heroVideo.pause();
      syncHeroBtn();
    });
  }

  // 5-square horizontal video row controls (individual click + master pause/play)
  const squareCards = Array.from(document.querySelectorAll('[data-square-video]'));
  const masterBtn = document.getElementById('strip-pause-all');
  let allPaused = prefersReduced;

  const syncSquare = (card) => {
    const v = card.querySelector('video');
    if (v) card.classList.toggle('is-paused', v.paused);
  };

  squareCards.forEach((card) => {
    const v = card.querySelector('video');
    if (!v) return;
    if (prefersReduced) v.pause();
    syncSquare(card);

    v.addEventListener('play', () => syncSquare(card));
    v.addEventListener('pause', () => syncSquare(card));

    const toggle = () => {
      if (v.paused) {
        delete card.dataset.userPaused;
        v.play().catch(() => {});
      } else {
        card.dataset.userPaused = 'true';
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

  // Lazy play: square videos load and play only while on screen (saves data on mobile)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = entry.target;
          const v = card.querySelector('video');
          if (!v) continue;
          if (entry.isIntersecting) {
            if (!allPaused && !card.dataset.userPaused) v.play().catch(() => {});
          } else if (!v.paused) {
            v.pause();
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0.15 }
    );
    squareCards.forEach((card) => io.observe(card));
  } else if (!prefersReduced) {
    squareCards.forEach((card) => card.querySelector('video')?.play().catch(() => {}));
  }

  if (masterBtn) {
    const syncMaster = () => {
      masterBtn.textContent = allPaused ? t('stripPlay') : t('stripPause');
    };
    syncMaster();
    document.addEventListener('hanifi:lang', syncMaster);
    masterBtn.addEventListener('click', () => {
      allPaused = !allPaused;
      squareCards.forEach((card) => {
        const v = card.querySelector('video');
        if (!v) return;
        delete card.dataset.userPaused;
        if (allPaused) v.pause();
        else v.play().catch(() => {});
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

document.querySelector('[data-lang-select]')?.addEventListener('change', (e) => applyLanguage(e.target.value));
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

  // Default OFF: music plays only when the visitor presses the speaker button.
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
