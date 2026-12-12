import { MENU_CATEGORIES } from './menu-data.js';
import { LANGUAGES, UI_STRINGS, CATEGORY_LABELS, DISH_NAMES } from './i18n.js';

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
const normalize = (s) =>
  s
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const getDishName = (item) =>
  currentLang === 'tr' ? item.name : (DISH_NAMES[item.name]?.[currentLang] || item.name);

const getDishDesc = (item) =>
  currentLang === 'tr' ? (item.desc || '') : (item.descEn || item.desc || '');

const getCatMeta = (cat) => {
  const entry = CATEGORY_LABELS[cat.id]?.[currentLang];
  return entry ? { label: entry[0], subtitle: entry[1] } : { label: cat.label, subtitle: cat.subtitle };
};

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

  for (const cat of MENU_CATEGORIES) {
    // Skip duplicate "En Sevilenler" when searching so results don't repeat
    if (q && cat.id === 'en-sevilenler') continue;

    const matchingItems = q
      ? cat.items.filter((item) => {
          const hay = normalize(`${item.name} ${getDishName(item)} ${item.desc ?? ''} ${item.descEn ?? ''}`);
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
      priceWrap.className = 'menu-row-price';
      if (item.oldPrice) {
        const old = document.createElement('span');
        old.className = 'menu-row-old';
        old.textContent = formatPrice(item.oldPrice);
        priceWrap.appendChild(old);
      }
      const price = document.createElement('span');
      price.textContent = formatPrice(item.price);
      priceWrap.appendChild(price);

      top.append(nameWrap, priceWrap);
      row.appendChild(top);

      const descText = getDishDesc(item);
      if (descText) {
        const desc = document.createElement('p');
        desc.className = 'menu-row-desc';
        desc.textContent = descText;
        row.appendChild(desc);
      }

      const ratingText = currentLang === 'tr' ? item.rating : (item.ratingEn || item.rating);
      if (ratingText) {
        const r = document.createElement('span');
        r.className = 'menu-row-rating';
        r.textContent = `★ ${ratingText}`;
        row.appendChild(r);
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

applyLang(currentLang);
