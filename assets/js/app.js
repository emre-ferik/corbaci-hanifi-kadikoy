import { LANGUAGES } from './i18n.js?v=20';
import {
  MENU_CATEGORIES, PICKS, SIGNATURE_ID, VIDEOS, text, itemName, itemDesc, catMeta, statusText, phoneIntl, applyShared
} from './site-data.js?v=20';
import { videoCard } from './video-dialog.js?v=20';

let currentLang = 'tr';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
} catch {
  // Ignore storage restrictions
}

const t = (key) => text(currentLang, key);

function updateLiveStatus() {
  const { text: label, isClosed } = statusText(currentLang);
  document.querySelectorAll('[data-live-status]').forEach((pill) => {
    pill.classList.toggle('is-closed', isClosed);
    const el = pill.querySelector('[data-live-status-text]');
    if (el) el.textContent = label;
  });
}

const lira = new Intl.NumberFormat('tr-TR');
const priceText = (item) => (item.soldOut ? t('soldOut') : item.price == null ? t('askPrice') : `${lira.format(item.price)} ₺`);
const dishUrl = (item) => `menu.html?lang=${currentLang}#yemek-${item.id}`;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, className, ...kids) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...kids);
  return node;
}

// Signature dishes on the home page; each card opens that dish on the menu page.
function renderPicks() {
  const grid = document.getElementById('picks-grid');
  if (!grid) return;
  grid.replaceChildren();
  for (const item of PICKS) {
    if (!item.img) continue;
    const card = document.createElement('a');
    card.className = 'pick';
    card.href = `menu.html?lang=${currentLang}#yemek-${item.id}`;
    const img = document.createElement('img');
    Object.assign(img, { src: item.img, alt: '', width: 640, height: 640, loading: 'lazy', decoding: 'async' });
    const title = document.createElement('span');
    title.className = 'pick-name';
    title.textContent = itemName(item, currentLang);
    const price = document.createElement('span');
    price.className = 'pick-price';
    price.textContent = priceText(item);
    const text = document.createElement('span');
    text.className = 'pick-text';
    text.append(title, price);
    card.append(img, text);
    grid.appendChild(card);
  }
}

// Menu sections that get a chapter of their own on the way down the page.
const CHAPTERS = [
  { cat: 'corbalar', clip: 'assets/video/serit-corba' },
  { cat: 'lahmacun-pideler', clip: 'assets/video/serit-lahmacun' },
  { cat: 'kebaplar', clip: 'assets/video/tile-karisik-kebap' },
  { cat: 'yoresel', clip: 'assets/video/serit-tava' }
];
const chapterOf = (id) => MENU_CATEGORIES.find((c) => c.id === id);

function photoCard(item) {
  const img = document.createElement('img');
  Object.assign(img, { src: item.img, alt: '', width: 640, height: 640, loading: 'lazy', decoding: 'async' });
  const price = el('bdi', 'dish-card-price', priceText(item));
  const card = el('a', 'dish-card', el('span', 'dish-card-frame', img), el('span', 'dish-card-name', itemName(item, currentLang)), price);
  card.href = dishUrl(item);
  return card;
}

// Name and price per line; short sections also show the description.
function priceList(cat) {
  const withDesc = cat.items.length <= 3;
  return el('ul', `price-list${withDesc ? ' has-desc' : ''}`, ...cat.items.map((item) => {
    const link = el('a', '', el('span', 'price-list-name', itemName(item, currentLang)), el('bdi', 'price-list-price', priceText(item)));
    const desc = withDesc && itemDesc(item, currentLang);
    if (desc) link.append(el('span', 'price-list-desc', desc));
    link.href = dishUrl(item);
    return el('li', '', link);
  }));
}

function strip(cards) {
  const row = el('div', 'dish-strip', ...cards);
  const arrow = (dir) => {
    const b = el('button', 'strip-arrow');
    b.type = 'button';
    b.setAttribute('aria-label', t(dir < 0 ? 'stripPrev' : 'stripNext'));
    b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
    b.addEventListener('click', () => {
      const flip = document.documentElement.dir === 'rtl' ? -1 : 1;
      row.scrollBy({ left: dir * flip * row.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
    });
    return b;
  };
  return el('div', 'dish-strip-wrap', row, el('div', 'strip-arrows', arrow(-1), arrow(1)));
}

function renderChapters() {
  const onTop = new Set(PICKS.map((i) => i.img));
  for (const { cat: id, clip } of CHAPTERS) {
    const host = document.querySelector(`[data-chapter="${id}"]`);
    const cat = chapterOf(id);
    if (!host) continue;
    host.hidden = !cat;
    if (!cat) continue;

    // The clip stays in place when the language changes, so it does not restart.
    let media = host.querySelector('.chapter-media');
    if (!media) {
      media = el('div', 'chapter-media');
      const video = document.createElement('video');
      Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `${clip}.webp?v=1`, src: `${clip}.mp4?v=1` });
      video.setAttribute('aria-hidden', 'true');
      const toggle = document.getElementById('hero-pause-btn').cloneNode(true);
      toggle.removeAttribute('id');
      media.append(video, toggle);
      host.append(media, el('div', 'chapter-body'));
      initClip(video, toggle);
    }

    const { label, subtitle } = catMeta(cat, currentLang);
    const heading = el('h2', 'section-heading', label);
    heading.id = `bolum-${id}`;
    host.setAttribute('aria-labelledby', heading.id);
    // One card per photo, leaving out photos already shown at the top.
    const seen = new Set(onTop);
    const withPhoto = cat.items.filter((i) => i.img && !seen.has(i.img) && seen.add(i.img));
    const useStrip = withPhoto.length >= 4;
    host.classList.toggle('has-strip', useStrip);
    const allText = t(useStrip ? 'chapterAll' : 'heroCtaMenu');
    const all = el('a', 'btn btn-outline-dark btn-go', allText);
    all.href = `menu.html?lang=${currentLang}#${id}`;
    all.setAttribute('aria-label', `${allText}: ${label}`);
    host.querySelector('.chapter-body').replaceChildren(heading, el('p', 'chapter-note', subtitle), ...(useStrip ? [] : [priceList(cat)]), all);
    host.querySelector('.dish-strip-wrap')?.remove();
    if (useStrip) host.append(strip(withPhoto.map(photoCard)));
  }
}

// "What shall we eat?": one soup and one main dish, picked at random.
let meal = null;
const canServe = (i) => i.img && i.price != null && !i.soldOut;
const SOUPS = (chapterOf('corbalar')?.items ?? []).filter((i) => canServe(i) && !/kavurma/.test(i.id));
const MAINS = ['yoresel', 'lahmacun-pideler', 'kebaplar'].flatMap((id) => chapterOf(id)?.items ?? [])
  .filter((i) => canServe(i) && !/kisilik/.test(i.id));
const another = (list, old) => {
  const rest = list.filter((i) => i !== old);
  return (rest.length ? rest : list)[Math.floor(Math.random() * (rest.length || list.length))];
};

function renderMeal(fresh) {
  const box = document.getElementById('meal');
  if (!box) return;
  box.hidden = !SOUPS.length || !MAINS.length;
  if (box.hidden) return;
  if (!meal || fresh) meal = [another(SOUPS, meal?.[0]), another(MAINS, meal?.[1])];
  document.getElementById('meal-cards').replaceChildren(...meal.map((item) => {
    const card = photoCard(item);
    card.querySelector('img').loading = fresh ? 'eager' : 'lazy';
    return card;
  }));
}

// The shop's own videos, without the clips already playing further up.
function renderHomeVideos() {
  const section = document.getElementById('home-videos');
  if (!section) return;
  const used = new Set(CHAPTERS.map((c) => `${c.clip}.mp4`));
  const list = VIDEOS.filter((v) => !used.has(v.src)).slice(0, 4);
  section.hidden = !list.length;
  document.getElementById('home-video-grid').replaceChildren(...list.map((v) => videoCard(v, currentLang)));
}

// The sections without a chapter, one per line with the price range.
function renderCatIndex() {
  const list = document.getElementById('cat-index');
  if (!list) return;
  const told = new Set(CHAPTERS.map((c) => c.cat));
  list.replaceChildren(...MENU_CATEGORIES.filter((c) => c.id !== SIGNATURE_ID && !told.has(c.id)).map((cat) => {
    const prices = cat.items.map((i) => i.price).filter((p) => p != null);
    const range = el('bdi', 'cat-index-range');
    const low = Math.min(...prices), high = Math.max(...prices);
    if (prices.length) range.textContent = `${low === high ? lira.format(low) : `${lira.format(low)}–${lira.format(high)}`} ₺`;
    const link = el('a', '', el('span', 'cat-index-name', catMeta(cat, currentLang).label), range);
    link.href = `menu.html?lang=${currentLang}#${cat.id}`;
    return el('li', '', link);
  }));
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

  applyShared(currentLang);

  const waNote = document.getElementById('wa-note');
  if (waNote) waNote.placeholder = t('waNotePh');

  renderPicks();
  renderChapters();
  renderMeal();
  renderHomeVideos();
  renderCatIndex();
  updateLiveStatus();
  document.dispatchEvent(new CustomEvent('hanifi:lang'));
}

// A silent clip with its pause button. It plays only while it is on screen and
// stays paused once the visitor pauses it.
function initClip(video, toggle) {
  const still = reduced || navigator.connection?.saveData;
  let stopped = still;
  const sync = () => {
    toggle.classList.toggle('is-paused', video.paused);
    toggle.setAttribute('aria-label', t(video.paused ? 'stripPlay' : 'stripPause'));
  };
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  toggle.addEventListener('click', () => {
    stopped = !video.paused;
    if (stopped) video.pause();
    else video.play().catch(() => {});
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) video.pause();
    else if (!stopped) video.play().catch(() => {});
  }, { threshold: 0.25 }).observe(video);
  sync();
}

function initVideos() {
  const hero = document.getElementById('hero-main-video');
  if (!hero) return;
  if (reduced) hero.pause();
  initClip(hero, document.getElementById('hero-pause-btn'));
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
    window.open(`https://wa.me/${phoneIntl}?text=${encodeURIComponent(parts.join(' '))}`, '_blank', 'noopener,noreferrer');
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

document.getElementById('meal-again')?.addEventListener('click', () => renderMeal(true));
document.querySelector('[data-lang-select]')?.addEventListener('change', (e) => applyLanguage(e.target.value));
document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.langBtn));
});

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

// Open/closed can change while the page stays open.
setInterval(updateLiveStatus, 60000);
