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

const selectedMap = new Map();

const t = (key) => UI_STRINGS[currentLang]?.[key] ?? UI_STRINGS.tr[key] ?? '';
const formatPrice = (v) => (v == null ? t('askPrice') : `${new Intl.NumberFormat('tr-TR').format(v)} ₺`);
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

// Total of the picks; a dish without a listed price is flagged, not counted as 0.
const totalText = (total) => {
  const open = [...selectedMap.values()].some(({ item }) => item.price == null);
  if (!open) return formatPrice(total);
  return total > 0 ? `${formatPrice(total)} + ${t('askPrice')}` : t('askPrice');
};

const itemKey = (item) => `${item.name}|${item.weight ?? ''}|${item.price}`;

function updateTray() {
  const tray = document.getElementById('qr-tray');
  const totalEl = document.getElementById('qr-tray-total');
  let count = 0;
  let total = 0;
  for (const { item, qty } of selectedMap.values()) {
    count += qty;
    total += (item.price ?? 0) * qty;
  }
  if (tray) tray.hidden = count === 0;
  if (totalEl) totalEl.textContent = `${count} · ${totalText(total)}`;
}

function renderWaiterDialog() {
  const listEl = document.getElementById('waiter-list');
  const totalEl = document.getElementById('waiter-total');
  if (!listEl || !totalEl) return;

  listEl.replaceChildren();
  let total = 0;

  for (const [key, entry] of selectedMap.entries()) {
    const { item, qty } = entry;
    total += (item.price ?? 0) * qty;

    const li = document.createElement('li');
    li.className = 'waiter-row';

    const info = document.createElement('div');
    const trLine = document.createElement('strong');
    trLine.textContent = `${item.name}${item.weight ? ` (${item.weight})` : ''}`;
    info.appendChild(trLine);

    const sub = document.createElement('span');
    sub.textContent =
      currentLang !== 'tr' && getDishName(item) !== item.name
        ? `${getDishName(item)} · ${formatPrice(item.price)}`
        : formatPrice(item.price);
    info.appendChild(sub);

    const controls = document.createElement('div');
    controls.className = 'waiter-qty';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.addEventListener('click', () => {
      if (entry.qty <= 1) selectedMap.delete(key);
      else entry.qty -= 1;
      updateTray();
      renderWaiterDialog();
      renderContinuousList();
    });

    const qtySpan = document.createElement('strong');
    qtySpan.textContent = String(qty);

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.addEventListener('click', () => {
      entry.qty += 1;
      updateTray();
      renderWaiterDialog();
      renderContinuousList();
    });

    controls.append(minus, qtySpan, plus);
    li.append(info, controls);
    listEl.appendChild(li);
  }

  totalEl.textContent = totalText(total);
}

function renderCats() {
  const nav = document.getElementById('qr-cats');
  if (!nav) return;
  nav.replaceChildren();

  for (const cat of MENU_CATEGORIES) {
    const { label } = getCatMeta(cat);
    const a = document.createElement('a');
    a.className = 'qr-cat-link';
    a.href = `#qr-${cat.id}`;
    a.textContent = label;
    nav.appendChild(a);
  }
}

function renderContinuousList() {
  const host = document.getElementById('qr-list');
  const search = document.getElementById('qr-search');
  if (!host) return;

  host.replaceChildren();
  const q = normalize((search?.value ?? '').trim());
  let totalRendered = 0;

  for (const cat of MENU_CATEGORIES) {
    if (q && cat.id === 'en-sevilenler') continue;

    const items = q
      ? cat.items.filter((item) =>
          normalize(`${item.name} ${getDishName(item)} ${item.desc ?? ''} ${item.descEn ?? ''} ${getDishDesc(item)}`).includes(q)
        )
      : cat.items;

    if (items.length === 0) continue;
    totalRendered += items.length;

    const { label, subtitle } = getCatMeta(cat);
    const sec = document.createElement('section');
    sec.id = `qr-${cat.id}`;
    sec.className = 'qr-cat-section';

    const head = document.createElement('div');
    head.className = 'qr-section-head';
    const h2 = document.createElement('h2');
    h2.textContent = label;
    const p = document.createElement('p');
    p.textContent = subtitle;
    head.append(h2, p);
    sec.appendChild(head);

    for (const item of items) {
      const key = itemKey(item);
      const existing = selectedMap.get(key);

      const row = document.createElement('article');
      row.className = 'qr-item-row';

      const top = document.createElement('div');
      top.className = 'qr-card-top';

      const h3 = document.createElement('h3');
      h3.className = 'qr-card-name';
      h3.textContent = `${getDishName(item)}${item.weight ? ` · ${item.weight}` : ''}`;

      if (currentLang !== 'tr' && getDishName(item) !== item.name) {
        const orig = document.createElement('span');
        orig.className = 'qr-card-orig';
        orig.textContent = item.name;
        h3.appendChild(orig);
      }

      const price = document.createElement('span');
      price.className = 'qr-card-price';
      price.textContent = formatPrice(item.price);

      top.append(h3, price);
      row.appendChild(top);

      const descText = getDishDesc(item);
      if (descText) {
        const desc = document.createElement('p');
        desc.className = 'qr-card-desc';
        desc.textContent = descText;
        row.appendChild(desc);
      }

      const foot = document.createElement('div');
      foot.className = 'qr-card-foot';

      const rating = document.createElement('span');
      rating.className = 'menu-row-rating';
      rating.textContent = '';

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = `qr-add-btn${existing ? ' is-added' : ''}`;
      addBtn.textContent = existing ? `${t('qrAddedBtn')} (${existing.qty})` : t('qrAddBtn');
      addBtn.addEventListener('click', () => {
        const cur = selectedMap.get(key);
        if (cur) cur.qty += 1;
        else selectedMap.set(key, { item, qty: 1 });
        updateTray();
        renderContinuousList();
      });

      foot.append(rating, addBtn);
      row.appendChild(foot);
      sec.appendChild(row);
    }

    host.appendChild(sec);
  }

  if (totalRendered === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-empty';
    empty.textContent = t('searchEmpty');
    host.appendChild(empty);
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

  const search = document.getElementById('qr-search');
  if (search) search.placeholder = t('searchPlaceholder');

  renderCats();
  renderContinuousList();
  updateTray();
}

document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => applyLang(btn.dataset.langBtn));
});

const searchInput = document.getElementById('qr-search');
const clearBtn = document.getElementById('qr-search-clear');
searchInput?.addEventListener('input', () => {
  if (clearBtn) clearBtn.hidden = searchInput.value.trim().length === 0;
  renderContinuousList();
});
clearBtn?.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = '';
  clearBtn.hidden = true;
  renderContinuousList();
});

const waiterDialog = document.getElementById('waiter-dialog');
document.getElementById('qr-open-waiter')?.addEventListener('click', () => {
  renderWaiterDialog();
  waiterDialog?.showModal();
});
document.getElementById('waiter-clear')?.addEventListener('click', () => {
  selectedMap.clear();
  updateTray();
  renderContinuousList();
  waiterDialog?.close();
});

applyLang(currentLang);
