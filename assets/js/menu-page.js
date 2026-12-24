import { DISH_DESC } from './dish-desc.js?v=15';
import { MENU_CATEGORIES } from './menu-data.js?v=15';
import { LANGUAGES, UI_STRINGS, CATEGORY_LABELS, DISH_NAMES } from './i18n.js?v=15';

let currentLang = 'tr';
try {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  const saved = urlLang || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) currentLang = saved;
} catch {
  // Ignore
}

const t = (key) => UI_STRINGS[currentLang]?.[key] ?? UI_STRINGS.tr[key] ?? '';
const formatPrice = (v) => `${new Intl.NumberFormat('tr-TR').format(v)} ₺`;
const priceText = (item) => (item.price == null ? t('askPrice') : formatPrice(item.price));
const normalize = (s) =>
  s
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const getDishName = (item) =>
  currentLang === 'tr' ? item.name : (DISH_NAMES[item.name]?.[currentLang] || item.name);

const getDishDesc = (item) =>
  currentLang === 'tr' ? (item.desc || '') : (DISH_DESC[item.name]?.[currentLang] || item.descEn || item.desc || '');

const getCatMeta = (cat) => {
  const entry = CATEGORY_LABELS[cat.id]?.[currentLang];
  return entry ? { label: entry[0], subtitle: entry[1] } : { label: cat.label, subtitle: cat.subtitle };
};

const SIGNATURE_ID = 'en-sevilenler';

const slugify = (s) =>
  normalize(s)
    .replace(/ı/g, 'i')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// "En Sevilenler": compact signature cards (name + price) that link to the
// full row in its own category, instead of repeating every description.
function renderSignature(cat, dishIds) {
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

  const grid = document.createElement('div');
  grid.className = 'sig-grid';

  for (const item of cat.items) {
    const card = document.createElement('a');
    card.className = item.img ? 'sig-card has-img' : 'sig-card';
    card.href = `#${dishIds.get(item.name) || 'corbalar'}`;

    if (item.img) {
      const img = document.createElement('img');
      img.className = 'sig-img';
      img.src = item.img;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 640;
      img.height = 640;
      card.appendChild(img);
    }

    const name = document.createElement('span');
    name.className = 'sig-name';
    name.textContent = getDishName(item);
    if (item.weight) {
      const w = document.createElement('span');
      w.className = 'menu-row-weight';
      w.textContent = item.weight;
      name.appendChild(w);
    }

    const price = document.createElement('span');
    price.className = 'sig-price';
    price.textContent = priceText(item);

    const see = document.createElement('span');
    see.className = 'sig-see';
    see.textContent = t('sigSee');

    card.append(name, price, see);
    grid.appendChild(card);
  }

  section.append(head, grid);
  return section;
}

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

  for (const cat of MENU_CATEGORIES) {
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

  // Anchor id for each dish's first appearance in a regular category,
  // so signature cards can jump straight to the full row.
  const dishIds = new Map();
  for (const cat of MENU_CATEGORIES) {
    if (cat.id === SIGNATURE_ID) continue;
    for (const item of cat.items) {
      if (!dishIds.has(item.name)) dishIds.set(item.name, `yemek-${slugify(item.name)}`);
    }
  }
  const assignedIds = new Set();

  for (const cat of MENU_CATEGORIES) {
    // Skip duplicate "En Sevilenler" when searching so results don't repeat
    if (q && cat.id === SIGNATURE_ID) continue;

    if (cat.id === SIGNATURE_ID) {
      host.appendChild(renderSignature(cat, dishIds));
      continue;
    }

    const matchingItems = q
      ? cat.items.filter((item) => {
          const hay = normalize(`${item.name} ${getDishName(item)} ${item.desc ?? ''} ${item.descEn ?? ''} ${getDishDesc(item)}`);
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

    const grid = document.createElement('div');
    grid.className = 'menu-list-grid';

    for (const item of matchingItems) {
      const row = document.createElement('article');
      row.className = 'menu-row';
      const rowId = dishIds.get(item.name);
      if (rowId && !assignedIds.has(rowId)) {
        row.id = rowId;
        assignedIds.add(rowId);
      }

      const top = document.createElement('div');
      top.className = 'menu-row-top';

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

      const priceWrap = document.createElement('div');
      priceWrap.className = item.price == null ? 'menu-row-price is-ask' : 'menu-row-price';
      if (item.oldPrice) {
        const old = document.createElement('span');
        old.className = 'menu-row-old';
        old.textContent = formatPrice(item.oldPrice);
        priceWrap.appendChild(old);
      }
      const price = document.createElement('span');
      price.textContent = priceText(item);
      priceWrap.appendChild(price);

      const leader = document.createElement('span');
      leader.className = 'menu-row-leader';
      leader.setAttribute('aria-hidden', 'true');

      top.append(nameWrap, leader, priceWrap);

      // Rows with a photo: thumbnail on the side, opens large on tap.
      let body = row;
      if (item.img) {
        row.classList.add('has-img');
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = 'menu-row-thumb';
        thumb.setAttribute('aria-label', getDishName(item));
        const img = document.createElement('img');
        img.src = item.img;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 640;
        img.height = 640;
        thumb.appendChild(img);
        thumb.addEventListener('click', () => openPhoto(item));
        body = document.createElement('div');
        body.className = 'menu-row-body';
        row.append(thumb, body);
      }
      // Same indent for dishes without a photo: a striped tile with the monogram.
      if (!item.img && cat.items.some((i) => i.img)) {
        row.classList.add('has-img');
        const blank = document.createElement('span');
        blank.className = 'menu-row-blank';
        blank.setAttribute('aria-hidden', 'true');
        blank.textContent = 'ÇH';
        body = document.createElement('div');
        body.className = 'menu-row-body';
        row.append(blank, body);
      }
      body.appendChild(top);

      const descText = getDishDesc(item);
      if (descText) {
        const desc = document.createElement('p');
        desc.className = 'menu-row-desc';
        desc.textContent = descText;
        body.appendChild(desc);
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

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = t(el.dataset.i18n);
    if (val) el.textContent = val;
  });

  document.querySelectorAll('[data-home-link]').forEach((a) => {
    a.href = `index.html?lang=${currentLang}`;
  });
  document.querySelectorAll('[data-home-contact]').forEach((a) => {
    a.href = `index.html?lang=${currentLang}#iletisim`;
  });
  document.querySelectorAll('[data-qr-link]').forEach((a) => {
    a.href = `qr-menu.html?lang=${currentLang}`;
  });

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
