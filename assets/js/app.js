import { MENU_CATEGORIES, CHEF_PAIRINGS } from './menu-data.js';

const I18N = {
  tr: {
    skip: 'İçeriğe geç',
    navLezzetler: 'Lezzetler',
    navSofra: 'Şef Önerisi',
    navSevilenler: 'En Sevilenler',
    navMenu: 'Tam Menü',
    navMutfak: 'Mutfağımız',
    navAdres: 'Adres & Ulaşım',
    openNow: 'Şu an açık · 08:30–03:30',
    closedNow: '08:30’da açılıyor · 08:30–03:30',
    heroEyebrow: 'Caferağa · Kadıköy · Güneşlibahçe',
    heroTitle: 'Beyran, kelle paça <em>&amp;</em> taş fırın.',
    heroDesc: '16 saat kısık ateşte kaynayan bol ilikli Gaziantep çorbaları, çıtır Antep lahmacunu ve zırh kıyması kebaplar. Sabahın ilk saatlerinden gece 03:30’a kadar sıcacık sofranız hazır.',
    heroCtaMenu: 'Menüye göz at',
    heroCtaMap: 'Yol tarifi al',
    heroSeal: '16 Saatlik Kazan · Her Gün 08:30–03:30',
    heroCaption: 'Gerçek Antep Beyranı · Tırnaklı pide & çiğ köfte ikramıyla',
    cat1Title: 'Çorbalar',
    cat1Meta: '9 çeşit · 16 saat kaynayan',
    cat2Title: 'Lahmacun & Pide',
    cat2Meta: '13 çeşit · Taş fırından',
    cat3Title: 'Kebap & Dürüm',
    cat3Meta: '13 çeşit · Zırh kıyması',
    cat4Title: 'Avantajlı Menüler',
    cat4Meta: '12 paket · Paylaşmalık',
    trioEyebrow: 'Hanifi’nin Üç Temeli',
    trioHeading: 'Çorba, fırın & ocakbaşı',
    trioLead: 'Gaziantep mutfağının sabır isteyen üç zanaatini Kadıköy’ün kalbinde tek çatı altında buluşturuyoruz. Her tabak günlük taze ikramlarla masanıza gelir.',
    pairingEyebrow: 'Bugün Ne İçsem?',
    pairingHeading: 'Günün saatine göre şefin sofra önerisi',
    pairingLead: 'Sabah çorbasından gece 02:00 şifasına kadar en uyumlu Gaziantep eşleşmelerini tek tıkla seçin.',
    pairingTotalLabel: 'Önerilen sofra toplamı',
    pairingOrderCta: 'TGO Yemek’ten Sipariş Ver',
    featuredEyebrow: 'Kadıköy’ün Tercihleri',
    featuredHeading: 'En sevilen lezzetler',
    featuredLead: 'Misafirlerimizin en yüksek puanı verdiği altı imza tabak. Detay ve pişirme notu için üzerine tıklayın.',
    featuredCardTitle: 'Menüden seçtiklerimiz',
    featuredCardHint: 'Detay için tıklayın',
    featuredNote: 'Tüm çorba ve fırın siparişleri kıtır ekmek, taze yeşillik ve günlük çiğ köfte ikramıyla servis edilir.',
    ratingSub: '678+ doğrulanmış değerlendirme · 337 yorum',
    ratingDelivery: 'Teslimat Puanı (TGO Yemek)',
    ratingService: 'Servis & Paketleme',
    ratingTopDish: 'Antep Lahmacunu Beğenisi',
    menuEyebrow: 'Gaziantep Çorbacı Hanifi',
    menuHeading: 'Tüm menü',
    menuLead: 'Kategori seçin, arayın ya da fotoğraf ve pişirme notlarını görmek için herhangi bir yemeğe tıklayın.',
    searchPlaceholder: 'Menüde ara (ör. beyran, yuvalama, lahmacun, pide)...',
    searchTitle: 'Arama sonuçları',
    searchEmpty: 'Bu aramaya uygun bir ürün bulunamadı. Farklı bir kelime deneyebilirsiniz (ör. beyran, lahmacun, pide).',
    hospitalityStrong: 'Hanifi İkram Geleneği:',
    hospitalityText: 'Çorbalarımızda kıtır ekmek, tırnaklı pide, yeşillik ve ev yapımı çiğ köfte ikramımızdır.',
    orderTgo: 'Online Sipariş Ver (TGO Yemek)',
    craftEyebrow: 'Gaziantep’ten Kadıköy’e',
    craftHeading: 'Kazan hiç sönmez, sofra hep tazedir.',
    craftLead: 'Gaziantep’te çorba yalnızca bir başlangıç değil, günün en kıymetli öğünüdür. Caferağa Güneşlibahçe’deki mutfağımızda kemik sularımız 16 saat ağır ateşte kaynar; Taşköprü sarımsağı, Antep pul biberi ve taş fırın kokusu sabah 08:30’dan gece 03:30’a kadar sokağa taşar.',
    galleryEyebrow: 'Sofradan Kareler',
    galleryHeading: 'Tezgahtan masanıza',
    galleryBtn: 'Tüm menüyü gör',
    visitEyebrow: 'Bizi Ziyaret Edin',
    visitHeading: 'Güneşlibahçe’de sıcacık bir kaseye bekleriz.',
    visitAddrLabel: 'Adres',
    visitHoursLabel: 'Saatler',
    visitHoursVal: 'Her gün 08:30 – 03:30 (Pazartesi – Pazar)',
    visitPhoneLabel: 'Telefon',
    visitPayLabel: 'Ödeme',
    visitPayVal: 'Kredi / Banka Kartı, Ticket Restaurant, Multinet, Setcard, Nakit',
    visitMapBtn: 'Google Haritalar’da Aç',
    visitCopyBtn: 'Adresi Kopyala',
    visitTabPhoto: 'Mekan Fotoğrafı',
    visitTabMap: 'Canlı Harita',
    copiedToast: 'Adres panoya kopyalandı',
    dialogOrderBtn: 'TGO Yemek’ten Sipariş Ver',
    dialogCallBtn: 'Telefonla Sor / Sipariş',
    dialogDefaultCraft: 'Günlük taze hazırlanır; kıtır ekmek, taze yeşillik ve çiğ köfte ikramıyla servis edilir.'
  },
  en: {
    skip: 'Skip to content',
    navLezzetler: 'Craft',
    navSofra: 'Chef Pairings',
    navSevilenler: 'Most Loved',
    navMenu: 'Full Menu',
    navMutfak: 'Our Kitchen',
    navAdres: 'Visit Us',
    openNow: 'Open now · 08:30–03:30',
    closedNow: 'Opens at 08:30 · 08:30–03:30',
    heroEyebrow: 'Caferağa · Kadıköy · Istanbul',
    heroTitle: 'Beyran, bone broth <em>&amp;</em> stone oven.',
    heroDesc: '16-hour marrow-rich Gaziantep soups, paper-thin stone-oven Antep lahmacun, and hand-minced charcoal kebabs. Served steaming hot every day from 08:30 until 03:30.',
    heroCtaMenu: 'Explore the menu',
    heroCtaMap: 'Get directions',
    heroSeal: '16-Hour Broth · Daily 08:30–03:30',
    heroCaption: 'Authentic Gaziantep Beyran · Served with tırnaklı pide & çiğ köfte',
    cat1Title: 'Soups',
    cat1Meta: '9 varieties · 16-hour simmer',
    cat2Title: 'Lahmacun & Pide',
    cat2Meta: '13 varieties · Stone oven',
    cat3Title: 'Kebabs & Wraps',
    cat3Meta: '13 varieties · Charcoal grill',
    cat4Title: 'Value Menus',
    cat4Meta: '12 sets · Made for sharing',
    trioEyebrow: 'Three Pillars of Hanifi',
    trioHeading: 'Broth, stone oven & charcoal',
    trioLead: 'Three patient Gaziantep culinary crafts brought together in the heart of Kadıköy. Every order arrives with our daily complimentary mezze.',
    pairingEyebrow: 'Chef’s Table Pairings',
    pairingHeading: 'Curated tables for every hour',
    pairingLead: 'From morning bone broth to 2 AM Kadıköy comfort food, pick your moment for our chef’s recommended combination.',
    pairingTotalLabel: 'Curated table total',
    pairingOrderCta: 'Order on TGO Yemek',
    featuredEyebrow: 'Kadıköy Favorites',
    featuredHeading: 'Most loved dishes',
    featuredLead: 'The six highest-rated signatures chosen by our regulars. Click any dish to view tasting notes and photo.',
    featuredCardTitle: 'House highlights',
    featuredCardHint: 'Click for details',
    featuredNote: 'All soups and oven dishes include complimentary crispy croutons, fresh herbs, and daily house-made çiğ köfte.',
    ratingSub: '678+ verified ratings · 337 reviews',
    ratingDelivery: 'Delivery Score (TGO Yemek)',
    ratingService: 'Service & Packaging',
    ratingTopDish: 'Antep Lahmacun Approval',
    menuEyebrow: 'Gaziantep Çorbacı Hanifi',
    menuHeading: 'Full menu',
    menuLead: 'Browse by category, search instantly, or click any dish to inspect tasting notes and order.',
    searchPlaceholder: 'Search menu (e.g. beyran, yuvalama, lahmacun, pide)...',
    searchTitle: 'Search results',
    searchEmpty: 'No dishes matched your search. Try another term such as beyran, lahmacun, or pide.',
    hospitalityStrong: 'Hanifi Hospitality:',
    hospitalityText: 'Soups are always served with crispy bread, tırnaklı pide, fresh greens, and house çiğ köfte.',
    orderTgo: 'Order Online (TGO Yemek)',
    craftEyebrow: 'From Gaziantep to Kadıköy',
    craftHeading: 'The cauldron never sleeps, the table stays fresh.',
    craftLead: 'In Gaziantep, soup is not a mere starter — it is the day’s most cherished ritual. In our Caferağa kitchen, marrow broths simmer gently for 16 hours while Taşköprü garlic, Antep chili, and stone-oven aromas fill the street from 08:30 to 03:30.',
    galleryEyebrow: 'From the Table',
    galleryHeading: 'Fresh from our kitchen',
    galleryBtn: 'View full menu',
    visitEyebrow: 'Visit Us in Kadıköy',
    visitHeading: 'A steaming bowl awaits on Güneşlibahçe.',
    visitAddrLabel: 'Address',
    visitHoursLabel: 'Hours',
    visitHoursVal: 'Every day 08:30 – 03:30 (Monday – Sunday)',
    visitPhoneLabel: 'Phone',
    visitPayLabel: 'Payment',
    visitPayVal: 'Credit / Debit Card, Ticket Restaurant, Multinet, Setcard, Cash',
    visitMapBtn: 'Open in Google Maps',
    visitCopyBtn: 'Copy Address',
    visitTabPhoto: 'Interior Photo',
    visitTabMap: 'Live Map',
    copiedToast: 'Address copied to clipboard',
    dialogOrderBtn: 'Order on TGO Yemek',
    dialogCallBtn: 'Call Restaurant',
    dialogDefaultCraft: 'Prepared fresh daily and served with crispy bread, herbs, and complimentary house çiğ köfte.'
  }
};

let currentLang = 'tr';
try {
  const saved = localStorage.getItem('hanifi_lang');
  if (saved === 'en' || saved === 'tr') currentLang = saved;
} catch {
  // Ignore storage restrictions
}

const t = (key) => I18N[currentLang][key] ?? I18N.tr[key] ?? '';

const formatPrice = (value) =>
  `${new Intl.NumberFormat('tr-TR').format(value)} ₺`;

const normalizeText = (text) =>
  text
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/* --------------------------------------------------------------------------
   1. Live Istanbul Opening Hours Status (08:30 – 03:30 Daily)
   -------------------------------------------------------------------------- */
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

/* --------------------------------------------------------------------------
   2. Native <dialog> Tasting Card Modal (Modern Web Guidance)
   -------------------------------------------------------------------------- */
const dishDialog = document.getElementById('dish-dialog');

function openDishModal(item, category) {
  if (!dishDialog) return;

  const isEn = currentLang === 'en';
  const img = dishDialog.querySelector('[data-dialog-img]');
  const eyebrow = dishDialog.querySelector('[data-dialog-eyebrow]');
  const title = dishDialog.querySelector('[data-dialog-title]');
  const price = dishDialog.querySelector('[data-dialog-price]');
  const desc = dishDialog.querySelector('[data-dialog-desc]');
  const craft = dishDialog.querySelector('[data-dialog-craft]');
  const tagsWrap = dishDialog.querySelector('[data-dialog-tags]');

  const displayName = isEn && item.nameEn ? item.nameEn : item.name;
  const displayDesc = isEn && item.descEn ? item.descEn : item.desc;
  const displayCraft = (isEn && item.craftEn ? item.craftEn : item.craft) || t('dialogDefaultCraft');
  const displayCat = category ? (isEn ? category.labelEn : category.label) : 'Çorbacı Hanifi';

  if (img) {
    img.src = item.img || category?.defaultImg || 'assets/images/hero-beyran.jpg';
    img.alt = displayName;
  }
  if (eyebrow) eyebrow.textContent = item.weight ? `${displayCat} · ${item.weight}` : displayCat;
  if (title) title.textContent = displayName;
  if (price) price.textContent = formatPrice(item.price);
  if (desc) desc.textContent = displayDesc || '';
  if (craft) craft.textContent = displayCraft;

  if (tagsWrap) {
    tagsWrap.replaceChildren();
    const badgeText = isEn && item.badgeEn ? item.badgeEn : item.badge;
    if (badgeText) {
      const b = document.createElement('span');
      b.className = 'pill pill-accent';
      b.textContent = badgeText;
      tagsWrap.appendChild(b);
    }
    const tags = isEn && item.tagsEn ? item.tagsEn : item.tags;
    if (tags) {
      for (const tg of tags) {
        const el = document.createElement('span');
        el.className = 'pill';
        el.textContent = tg;
        tagsWrap.appendChild(el);
      }
    }
    const ratingText = isEn && item.ratingEn ? item.ratingEn : item.rating;
    if (ratingText) {
      const r = document.createElement('span');
      r.className = 'menu-rating';
      r.textContent = `★ ${ratingText}`;
      tagsWrap.appendChild(r);
    }
  }

  dishDialog.showModal();
}

function initDialogFallback() {
  if (!dishDialog) return;

  // Fallback for browsers without native <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dishDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dishDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dishDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dishDialog.close();
    });
  }

  dishDialog.addEventListener('close', () => {
    dishDialog.returnValue = '';
  });
}

function findItemByName(name) {
  for (const cat of MENU_CATEGORIES) {
    const found = cat.items.find((i) => i.name.toLowerCase() === name.toLowerCase());
    if (found) return { item: found, category: cat };
  }
  return null;
}

/* --------------------------------------------------------------------------
   3. Chef's Table Pairing Selector
   -------------------------------------------------------------------------- */
let activePairingId = CHEF_PAIRINGS[0].id;

function renderPairings() {
  const pillsHost = document.getElementById('pairing-pills');
  const cardHost = document.getElementById('pairing-card');
  if (!pillsHost || !cardHost) return;

  const isEn = currentLang === 'en';

  pillsHost.replaceChildren();
  for (const preset of CHEF_PAIRINGS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pairing-pill';
    btn.setAttribute('aria-pressed', preset.id === activePairingId ? 'true' : 'false');
    btn.textContent = isEn ? preset.labelEn : preset.label;
    btn.addEventListener('click', () => {
      activePairingId = preset.id;
      renderPairings();
    });
    pillsHost.appendChild(btn);
  }

  const active = CHEF_PAIRINGS.find((p) => p.id === activePairingId) ?? CHEF_PAIRINGS[0];

  cardHost.innerHTML = `
    <div class="pairing-copy">
      <span class="pairing-time">${active.timeHint}</span>
      <h3>${isEn ? active.titleEn : active.title}</h3>
      <p>${isEn ? active.noteEn : active.note}</p>
      <div class="pairing-footer">
        <div class="pairing-total">
          <span>${t('pairingTotalLabel')}</span>
          <strong>${formatPrice(active.total)}</strong>
        </div>
        <a class="btn btn-dark" href="https://tgoyemek.com/restoranlar/389206#bu-restoranin-en-sevilenleri" target="_blank" rel="noopener noreferrer">
          ${t('pairingOrderCta')}
        </a>
      </div>
    </div>
    <div class="pairing-items">
      ${active.items
        .map(
          (it) => `
        <div class="pairing-item">
          <img src="${it.img}" alt="${isEn ? it.nameEn : it.name}" width="120" height="120" loading="lazy">
          <span class="pairing-item-name">${isEn ? it.nameEn : it.name}</span>
          <span class="pairing-item-price">${formatPrice(it.price)}</span>
        </div>`
        )
        .join('')}
    </div>
  `;
}

/* --------------------------------------------------------------------------
   4. Accessible Interactive Menu Explorer
   -------------------------------------------------------------------------- */
let activeCategoryId = MENU_CATEGORIES[0].id;
let tabButtons = [];

function createMenuItemButton(item, category, categoryLabel = '') {
  const isEn = currentLang === 'en';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-item';
  btn.addEventListener('click', () => openDishModal(item, category));

  const top = document.createElement('div');
  top.className = 'menu-item-top';

  const title = document.createElement('span');
  title.className = 'menu-item-name';
  title.textContent = isEn && item.nameEn ? item.nameEn : item.name;

  if (item.weight) {
    const weight = document.createElement('span');
    weight.className = 'menu-item-weight';
    weight.textContent = item.weight;
    title.appendChild(weight);
  }

  const priceWrap = document.createElement('span');
  priceWrap.className = 'menu-item-price';

  if (item.oldPrice) {
    const oldSpan = document.createElement('span');
    oldSpan.className = 'menu-item-old-price';
    oldSpan.textContent = formatPrice(item.oldPrice);
    priceWrap.appendChild(oldSpan);
  }

  const priceSpan = document.createElement('span');
  priceSpan.textContent = formatPrice(item.price);
  priceWrap.appendChild(priceSpan);

  top.append(title, priceWrap);
  btn.appendChild(top);

  const descText = isEn && item.descEn ? item.descEn : item.desc;
  if (descText) {
    const desc = document.createElement('p');
    desc.className = 'menu-item-desc';
    desc.textContent = descText;
    btn.appendChild(desc);
  }

  const badgeText = isEn && item.badgeEn ? item.badgeEn : item.badge;
  const tags = isEn && item.tagsEn ? item.tagsEn : item.tags;
  const ratingText = isEn && item.ratingEn ? item.ratingEn : item.rating;

  if (badgeText || (tags && tags.length) || ratingText || categoryLabel) {
    const meta = document.createElement('div');
    meta.className = 'menu-item-meta';

    if (categoryLabel) {
      const catPill = document.createElement('span');
      catPill.className = 'pill';
      catPill.textContent = categoryLabel;
      meta.appendChild(catPill);
    }

    if (badgeText) {
      const badge = document.createElement('span');
      badge.className = 'pill pill-accent';
      badge.textContent = badgeText;
      meta.appendChild(badge);
    }

    if (tags) {
      for (const tag of tags) {
        const tagEl = document.createElement('span');
        tagEl.className = 'pill';
        tagEl.textContent = tag;
        meta.appendChild(tagEl);
      }
    }

    if (ratingText) {
      const rating = document.createElement('span');
      rating.className = 'menu-rating';
      rating.textContent = `★ ${ratingText}`;
      meta.appendChild(rating);
    }

    btn.appendChild(meta);
  }

  return btn;
}

function renderMenuTabsAndPanel(scrollTab = false) {
  const tablist = document.getElementById('menu-tablist');
  const panelHost = document.getElementById('menu-panel-host');
  const searchInput = document.getElementById('menu-search');
  const countEl = document.getElementById('menu-count');
  if (!tablist || !panelHost) return;

  const isEn = currentLang === 'en';

  // Rebuild tabs for current language
  tablist.replaceChildren();
  tabButtons = [];

  MENU_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.id = `tab-${cat.id}`;
    btn.className = 'menu-tab';
    btn.dataset.category = cat.id;
    const isSelected = cat.id === activeCategoryId;
    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    btn.tabIndex = isSelected ? 0 : -1;
    btn.textContent = `${isEn ? cat.labelEn : cat.label} (${cat.items.length})`;
    if (isSelected) btn.setAttribute('focusgroupstart', '');

    btn.addEventListener('click', () => {
      if (searchInput && searchInput.value.trim()) {
        searchInput.value = '';
        const clearBtn = document.getElementById('menu-search-clear');
        if (clearBtn) clearBtn.hidden = true;
      }
      activeCategoryId = cat.id;
      renderMenuTabsAndPanel(true);
    });

    tablist.appendChild(btn);
    tabButtons.push(btn);
  });

  if (scrollTab) {
    const activeBtn = tabButtons.find((b) => b.dataset.category === activeCategoryId);
    activeBtn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  const category = MENU_CATEGORIES.find((c) => c.id === activeCategoryId) ?? MENU_CATEGORIES[0];
  const query = searchInput?.value ?? '';
  const cleanQuery = normalizeText(query.trim());

  panelHost.replaceChildren();
  const wrapper = document.createElement('div');
  wrapper.className = 'menu-panel-inner';
  wrapper.setAttribute('role', 'tabpanel');
  wrapper.setAttribute('aria-labelledby', `tab-${category.id}`);

  if (cleanQuery) {
    const seen = new Set();
    const matches = [];
    for (const cat of MENU_CATEGORIES) {
      if (cat.id === 'en-sevilenler') continue;
      for (const item of cat.items) {
        const key = `${item.name}|${item.weight ?? ''}|${item.price}`;
        if (seen.has(key)) continue;
        const haystack = normalizeText(
          `${item.name} ${item.nameEn ?? ''} ${item.desc ?? ''} ${item.descEn ?? ''} ${(item.tags ?? []).join(' ')} ${(item.tagsEn ?? []).join(' ')} ${cat.label} ${cat.labelEn}`
        );
        if (haystack.includes(cleanQuery)) {
          seen.add(key);
          matches.push({ item, cat, categoryLabel: isEn ? cat.labelEn : cat.label });
        }
      }
    }

    const header = document.createElement('div');
    header.className = 'menu-panel-header';
    header.innerHTML = `<h3>${t('searchTitle')}</h3><p>“${query.trim()}”</p>`;
    wrapper.appendChild(header);

    if (countEl) {
      countEl.textContent = isEn ? `${matches.length} results` : `${matches.length} sonuç bulundu`;
    }

    if (matches.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'menu-empty';
      empty.textContent = t('searchEmpty');
      wrapper.appendChild(empty);
    } else {
      const grid = document.createElement('div');
      grid.className = 'menu-items-grid';
      for (const { item, cat, categoryLabel } of matches) {
        grid.appendChild(createMenuItemButton(item, cat, categoryLabel));
      }
      wrapper.appendChild(grid);
    }
  } else {
    const header = document.createElement('div');
    header.className = 'menu-panel-header';
    const h3 = document.createElement('h3');
    h3.textContent = isEn ? category.labelEn : category.label;
    const p = document.createElement('p');
    p.textContent = isEn ? category.subtitleEn : category.subtitle;
    header.append(h3, p);
    wrapper.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'menu-items-grid';
    for (const item of category.items) {
      grid.appendChild(createMenuItemButton(item, category));
    }
    wrapper.appendChild(grid);

    if (countEl) {
      countEl.textContent = isEn
        ? `${category.items.length} dishes`
        : `${category.items.length} ürün gösteriliyor`;
    }
  }

  panelHost.appendChild(wrapper);
}

function initMenuInteractions() {
  const tablist = document.getElementById('menu-tablist');
  const searchInput = document.getElementById('menu-search');
  const clearBtn = document.getElementById('menu-search-clear');

  tablist?.addEventListener('keydown', (e) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(e.key)) return;

    const currentIdx = tabButtons.findIndex((b) => b === document.activeElement);
    if (currentIdx === -1) return;

    e.preventDefault();
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabButtons.length;
    if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabButtons.length) % tabButtons.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = tabButtons.length - 1;

    activeCategoryId = tabButtons[nextIdx].dataset.category;
    renderMenuTabsAndPanel(true);
    tabButtons[nextIdx]?.focus();
  });

  searchInput?.addEventListener('input', () => {
    if (clearBtn) clearBtn.hidden = searchInput.value.trim().length === 0;
    renderMenuTabsAndPanel(false);
  });

  clearBtn?.addEventListener('click', () => {
    if (!searchInput) return;
    searchInput.value = '';
    clearBtn.hidden = true;
    searchInput.focus();
    renderMenuTabsAndPanel(false);
  });

  document.querySelectorAll('[data-jump-category]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetCat = link.dataset.jumpCategory;
      if (targetCat) {
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
        activeCategoryId = targetCat;
        renderMenuTabsAndPanel(true);
      }
    });
  });

  // Wire clickable dish cards in Featured & Gallery sections
  document.querySelectorAll('[data-dish-name]').forEach((el) => {
    const open = () => {
      const match = findItemByName(el.dataset.dishName);
      if (match) openDishModal(match.item, match.category);
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. TR / EN Language Switcher
   -------------------------------------------------------------------------- */
function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  try {
    localStorage.setItem('hanifi_lang', lang);
  } catch {
    // Ignore storage errors
  }

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.langBtn === lang ? 'true' : 'false');
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const val = t(key);
    if (!val) return;
    if (el.dataset.i18nHtml === 'true') {
      el.innerHTML = val;
    } else {
      el.textContent = val;
    }
  });

  const searchInput = document.getElementById('menu-search');
  if (searchInput) searchInput.placeholder = t('searchPlaceholder');

  updateLiveStatus();
  renderPairings();
  renderMenuTabsAndPanel(false);
}

function initLanguageSwitcher() {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.langBtn));
  });
}

/* --------------------------------------------------------------------------
   6. Visit Card Map Toggle + Copy Address Toast
   -------------------------------------------------------------------------- */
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

function initVisitExtras() {
  const tabBtns = document.querySelectorAll('[data-visit-tab]');
  const photoEl = document.getElementById('visit-photo');
  const mapEl = document.getElementById('visit-map');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.visitTab;
      tabBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      if (photoEl && mapEl) {
        photoEl.hidden = mode !== 'photo';
        mapEl.hidden = mode !== 'map';
      }
    });
  });

  const copyBtn = document.querySelector('[data-copy-address]');
  copyBtn?.addEventListener('click', async () => {
    const addr = 'Caferağa Mahallesi, Güneşli Bahçe Sok. No: 18, 34710 Kadıköy / İstanbul';
    try {
      await navigator.clipboard.writeText(addr);
      showToast(t('copiedToast'));
    } catch {
      showToast(addr);
    }
  });
}

/* --------------------------------------------------------------------------
   7. Header Scroll Elevation & Reveal
   -------------------------------------------------------------------------- */
function initHeaderAndReveal() {
  const header = document.querySelector('.site-header');
  const onScrollHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-visible'));
    return;
  }

  const revealInOrAboveViewport = () => {
    const cutoff = window.innerHeight * 0.96;
    nodes.forEach((n) => {
      if (n.classList.contains('is-visible')) return;
      if (n.getBoundingClientRect().top <= cutoff) n.classList.add('is-visible');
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
  window.addEventListener('scroll', revealInOrAboveViewport, { passive: true });
  revealInOrAboveViewport();
}

/* --------------------------------------------------------------------------
   Bootstrap
   -------------------------------------------------------------------------- */
initDialogFallback();
initMenuInteractions();
initLanguageSwitcher();
initVisitExtras();
initHeaderAndReveal();
applyLanguage(currentLang);
