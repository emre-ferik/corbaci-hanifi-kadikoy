import { LANGUAGES } from './i18n.js?v=19';
import {
  MENU_CATEGORIES, SIGNATURE_ID, text, itemName, itemDesc, catMeta, applyShared
} from './site-data.js?v=19';

let currentLang = 'tr';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
} catch {
  // Ignore
}

const t = (key) => text(currentLang, key);
const formatPrice = (v) => `${new Intl.NumberFormat('tr-TR').format(v)} ₺`;
const noPrice = (item) => item.soldOut || item.price == null;
const priceText = (item) =>
  item.soldOut ? t('soldOut') : item.price == null ? t('askPrice') : formatPrice(item.price);
const normalize = (s) =>
  s
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// The favourites are marked on their own rows instead of being listed twice.
const favorites = new Set(MENU_CATEGORIES.find((c) => c.id === SIGNATURE_ID)?.items.map((i) => i.id));
const CATEGORIES = MENU_CATEGORIES.filter((c) => c.id !== SIGNATURE_ID);

const getDishName = (item) => itemName(item, currentLang);

const getDishDesc = (item) => itemDesc(item, currentLang);

const getCatMeta = (cat) => catMeta(cat, currentLang);

// Large photo view for a dish (native <dialog>, closes on backdrop tap or Esc)
let photoDialog = null;
function openPhoto(item) {
  if (!photoDialog) {
    photoDialog = document.createElement('dialog');
    photoDialog.className = 'photo-dialog';
    photoDialog.innerHTML = `
      <figure>
        <img alt="" width="640" height="640">
        <figcaption><span class="photo-name"></span><span class="photo-price"></span></figcaption>
      </figure>
      <button type="button" class="photo-close" aria-label="×">×</button>`;
    photoDialog.addEventListener('click', (e) => {
      if (e.target === photoDialog || e.target.closest('.photo-close')) photoDialog.close();
    });
    document.body.appendChild(photoDialog);
  }
  photoDialog.querySelector('img').src = item.img;
  photoDialog.querySelector('img').alt = getDishName(item);
  photoDialog.querySelector('.photo-name').textContent = getDishName(item);
  photoDialog.querySelector('.photo-price').textContent = priceText(item);
  photoDialog.showModal();
}

// Highlight the category currently on screen in the sticky jump bar
let spyObserver = null;
function initScrollSpy() {
  spyObserver?.disconnect();
  const nav = document.getElementById('menu-jump-links');
  if (!nav || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    nav.querySelectorAll('.menu-jump-link').forEach((a) => {
      const on = a.getAttribute('href') === `#${id}`;
      if (on) {
        a.setAttribute('aria-current', 'true');
        a.scrollIntoView({ block: 'nearest', inline: 'center' });
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };

  spyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id);
      }
    },
    { rootMargin: '-35% 0px -60% 0px' }
  );
  document.querySelectorAll('.menu-cat-block').forEach((s) => spyObserver.observe(s));
}

function renderJumpLinks() {
  const nav = document.getElementById('menu-jump-links');
  if (!nav) return;
  nav.replaceChildren();

  for (const cat of CATEGORIES) {
    const { label } = getCatMeta(cat);
    const a = document.createElement('a');
    a.className = 'menu-jump-link';
    a.href = `#${cat.id}`;
    a.textContent = label;
    nav.appendChild(a);
  }
}

function renderContinuousMenu() {
  const host = document.getElementById('menu-sheet');
  const searchInput = document.getElementById('menu-search');
  if (!host) return;

  host.replaceChildren();
  const q = normalize((searchInput?.value ?? '').trim());
  let totalRendered = 0;

  for (const cat of CATEGORIES) {
    const matchingItems = q
      ? cat.items.filter((item) => {
          const hay = normalize(`${item.name} ${getDishName(item)} ${item.desc ?? ''} ${getDishDesc(item)}`);
          return hay.includes(q);
        })
      : cat.items;

    if (matchingItems.length === 0) continue;
    totalRendered += matchingItems.length;

    const { label, subtitle } = getCatMeta(cat);

    const section = document.createElement('section');
    section.id = cat.id;
    section.className = 'menu-cat-block';

    const head = document.createElement('div');
    head.className = 'menu-cat-head';
    const h2 = document.createElement('h2');
    h2.textContent = label;
    const p = document.createElement('p');
    p.textContent = subtitle;
    head.append(h2, p);
    section.appendChild(head);

    // Sections without a photo (drinks) are a plain list: name ..... price.
    const plain = !cat.items.some((i) => i.img);
    const shown = new Set();
    const grid = document.createElement('div');
    grid.className = plain ? 'menu-list-grid is-plain' : 'menu-list-grid';

    for (const item of matchingItems) {
      const row = document.createElement('article');
      row.className = item.soldOut ? 'menu-row is-out' : 'menu-row';
      row.id = `yemek-${item.id}`;

      const nameWrap = document.createElement('h3');
      nameWrap.className = 'menu-row-name';
      nameWrap.textContent = getDishName(item);

      if (currentLang !== 'tr' && getDishName(item) !== item.name) {
        const orig = document.createElement('span');
        orig.className = 'menu-row-weight';
        orig.textContent = `(${item.name})`;
        nameWrap.appendChild(orig);
      }

      if (item.weight) {
        const w = document.createElement('span');
        w.className = 'menu-row-weight';
        w.textContent = item.weight;
        nameWrap.appendChild(w);
      }

      if (favorites.has(item.id)) {
        const tag = document.createElement('span');
        tag.className = 'menu-row-tag';
        tag.textContent = t('favTag');
        nameWrap.appendChild(tag);
      }

      const priceWrap = document.createElement('div');
      priceWrap.className = noPrice(item) ? 'menu-row-price is-ask' : 'menu-row-price';
      if (item.oldPrice && !noPrice(item)) {
        const old = document.createElement('span');
        old.className = 'menu-row-old';
        old.textContent = formatPrice(item.oldPrice);
        priceWrap.appendChild(old);
      }
      const price = document.createElement('span');
      price.textContent = priceText(item);
      priceWrap.appendChild(price);

      const body = document.createElement('div');
      body.className = 'menu-row-body';
      body.appendChild(nameWrap);
      const descText = getDishDesc(item);
      if (descText) {
        const desc = document.createElement('p');
        desc.className = 'menu-row-desc';
        desc.textContent = descText;
        body.appendChild(desc);
      }
      body.appendChild(priceWrap);
      row.appendChild(body);

      // Several soups and wraps share one picture; show it once per section.
      if (item.img && !shown.has(item.img)) {
        shown.add(item.img);
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = 'menu-row-thumb';
        thumb.setAttribute('aria-label', getDishName(item));
        const img = document.createElement('img');
        Object.assign(img, { src: item.img, alt: '', loading: 'lazy', decoding: 'async', width: 640, height: 640 });
        thumb.appendChild(img);
        thumb.addEventListener('click', () => openPhoto(item));
        row.appendChild(thumb);
      }

      grid.appendChild(row);
    }

    section.appendChild(grid);
    host.appendChild(section);
  }

  if (totalRendered === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-empty';
    empty.textContent = t('searchEmpty');
    host.appendChild(empty);
  } else {
    const banner = document.createElement('div');
    banner.className = 'menu-hospitality-banner';
    banner.innerHTML = `
      <span><strong>${t('hospitalityStrong')}</strong> ${t('hospitalityText')}</span>
      <a class="btn btn-dark" href="https://tgoyemek.com/restoranlar/389206#bu-restoranin-en-sevilenleri" target="_blank" rel="noopener noreferrer">${t('orderTgo')}</a>
    `;
    host.appendChild(banner);
  }

  initScrollSpy();
}

function applyLang(lang) {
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

  const search = document.getElementById('menu-search');
  if (search) search.placeholder = t('searchPlaceholder');

  renderJumpLinks();
  renderContinuousMenu();
}

document.querySelector('[data-lang-select]')?.addEventListener('change', (e) => applyLang(e.target.value));
document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => applyLang(btn.dataset.langBtn));
});

const searchInput = document.getElementById('menu-search');
const clearBtn = document.getElementById('menu-search-clear');
searchInput?.addEventListener('input', () => {
  if (clearBtn) clearBtn.hidden = searchInput.value.trim().length === 0;
  renderContinuousMenu();
});
clearBtn?.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = '';
  clearBtn.hidden = true;
  renderContinuousMenu();
});

// Keep the sticky jump bar just under the sticky header (header height varies by width)
const syncHeaderOffset = () => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const sticky = getComputedStyle(header).position === 'sticky';
  document.documentElement.style.setProperty('--header-h', `${sticky ? header.offsetHeight : 0}px`);
  const jump = document.querySelector('.menu-jump-bar');
  if (jump) document.documentElement.style.setProperty('--jump-h', `${jump.offsetHeight}px`);
};
syncHeaderOffset();
window.addEventListener('resize', syncHeaderOffset, { passive: true });

applyLang(currentLang);

// Rows are rendered by script, so land on the requested dish or category here.
if (location.hash.length > 1) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) {
    const land = () => target.isConnected && target.scrollIntoView({ block: 'start', behavior: 'instant' });
    land();
    document.fonts?.ready.then(() => { syncHeaderOffset(); if (window.scrollY) land(); });
  }
}
