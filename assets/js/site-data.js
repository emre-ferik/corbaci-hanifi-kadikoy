// Everything the shop can change lives in assets/data/site.json and is edited
// from yonetim.html. This module loads it and hands it to the pages.
import { UI_STRINGS } from './i18n.js?v=20';

export const DATA_URL = 'assets/data/site.json';
export const DRAFT_KEY = 'hanifi_taslak';

// ?taslak=1 shows the unpublished draft saved in this browser by the panel.
export const isDraft = new URLSearchParams(location.search).has('taslak');

async function load() {
  if (isDraft) {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
      if (draft?.data?.menu) return draft.data;
    } catch { /* fall through to the published data */ }
  }
  for (const cache of ['no-cache', 'force-cache']) {
    try {
      const res = await fetch(DATA_URL, { cache });
      if (res.ok) return await res.json();
    } catch { /* try the cached copy */ }
  }
  return { menu: [], hours: [] };
}

export const SITE = await load();

const DAYS = {
  tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  de: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  ar: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  fr: ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']
};

export const isShut = (h) => !h || h.closed || !h.open || !h.close;
const mins = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

// "Pazar–Perşembe 08:00–02:00, Cuma–Cumartesi 08:00–04:00"
export function hoursText(hours, lang) {
  if (!hours || hours.length !== 7) return '';
  const names = DAYS[lang] ?? DAYS.tr;
  const S = UI_STRINGS[lang] ?? UI_STRINGS.tr;
  const val = (d) => (isShut(hours[d]) ? S.dayClosed : `${hours[d].open}–${hours[d].close}`);
  const start = [1, 2, 3, 4, 5, 6, 0].find((d) => val(d) !== val((d + 6) % 7));
  if (start === undefined) return `${S.everyDay} ${val(0)}`;
  // Begin at a change of hours, so a run such as Sunday–Thursday stays whole.
  const groups = [];
  for (let i = 0; i < 7; i++) {
    const d = (start + i) % 7;
    const last = groups[groups.length - 1];
    if (last && last.val === val(d)) last.to = d;
    else groups.push({ from: d, to: d, val: val(d) });
  }
  groups.sort((a, b) => ((b.to - b.from + 7) % 7) - ((a.to - a.from + 7) % 7));
  return groups
    .map((g) => `${names[g.from]}${g.from === g.to ? '' : `–${names[g.to]}`} ${g.val}`)
    .join(lang === 'ar' ? '، ' : ', ');
}

// day: 0 = Sunday. After midnight the previous day's hours still apply.
export function shopStatus(hours, day, minutes) {
  if (!hours || hours.length !== 7) return { isOpen: false };
  const prev = hours[(day + 6) % 7];
  if (!isShut(prev) && mins(prev.close) <= mins(prev.open) && minutes < mins(prev.close)) {
    return { isOpen: true, closes: prev.close };
  }
  const today = hours[day];
  if (!isShut(today) && minutes >= mins(today.open)
    && (mins(today.close) <= mins(today.open) || minutes < mins(today.close))) {
    return { isOpen: true, closes: today.close };
  }
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7;
    if (!isShut(hours[d]) && (i > 0 || minutes < mins(hours[d].open))) {
      return { isOpen: false, opens: hours[d].open, opensDay: i > 1 ? d : null };
    }
  }
  return { isOpen: false };
}

export function statusText(lang, now = new Date(Date.now() + 3 * 3600 * 1000)) {
  const S = UI_STRINGS[lang] ?? UI_STRINGS.tr;
  if (SITE.tempClosed) return { text: S.tempClosed, isClosed: true };
  const s = shopStatus(SITE.hours, now.getUTCDay(), now.getUTCHours() * 60 + now.getUTCMinutes());
  if (s.isOpen) return { text: S.openNow.replace('{c}', s.closes), isClosed: false };
  if (!s.opens) return { text: S.tempClosed, isClosed: true };
  const day = s.opensDay == null ? '' : `${(DAYS[lang] ?? DAYS.tr)[s.opensDay]} `;
  return { text: S.closedNow.replace('{o}', day + s.opens), isClosed: true };
}

const phone = SITE.phone || '0531 436 74 27';
const digits = phone.replace(/\D/g, '');
export const phoneIntl = digits.startsWith('90') ? digits : `90${digits.replace(/^0/, '')}`;

// Site text: the shop's own wording first, then the built-in one. When only the
// Turkish text was changed, other languages keep their built-in translation.
export function text(lang, key) {
  const raw = SITE.texts?.[key]?.[lang] || UI_STRINGS[lang]?.[key] || SITE.texts?.[key]?.tr || UI_STRINGS.tr[key] || '';
  return raw.replace('{hours}', hoursText(SITE.hours, lang)).replace('{phone}', phone);
}

export const itemName = (item, lang) => (lang !== 'tr' && item.i18n?.[lang]?.name) || item.name;
export const itemDesc = (item, lang) =>
  (lang !== 'tr' && (item.i18n?.[lang]?.desc || item.i18n?.en?.desc)) || item.desc || '';
export const catMeta = (cat, lang) => ({
  label: (lang !== 'tr' && cat.i18n?.[lang]?.name) || cat.name,
  subtitle: (lang !== 'tr' && cat.i18n?.[lang]?.note) || cat.note || ''
});

const menu = (SITE.menu ?? [])
  .filter((c) => !c.hidden)
  .map((c) => ({ ...c, items: c.items.filter((i) => !i.hidden) }))
  .filter((c) => c.items.length);
const byId = new Map(menu.flatMap((c) => c.items).map((i) => [i.id, i]));
const pick = (ids) => (ids ?? []).map((id) => byId.get(id)).filter(Boolean);

export const PICKS = pick(SITE.picks);
export const VIDEOS = (SITE.videos ?? []).filter((v) => !v.hidden && v.src);
export const SIGNATURE_ID = 'en-sevilenler';
const favorites = pick(SITE.favorites);
const langs = Object.keys(UI_STRINGS).filter((l) => l !== 'tr');
export const MENU_CATEGORIES = favorites.length
  ? [{
      id: SIGNATURE_ID,
      name: UI_STRINGS.tr.favName,
      note: UI_STRINGS.tr.favNote,
      i18n: Object.fromEntries(langs.map((l) => [l, { name: UI_STRINGS[l].favName, note: UI_STRINGS[l].favNote }])),
      items: favorites
    }, ...menu]
  : menu;

// Shared page parts: texts, phone, photos and the notice bar.
export function applyShared(lang) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = text(lang, el.dataset.i18n);
    if (!val) return;
    if (el.dataset.i18nHtml === 'true') {
      // "&" and *starred* words are set in brass; everything stays plain text.
      el.replaceChildren(...val.split(/(\*[^*]+\*|&)/).filter(Boolean).map((part) => {
        if (part !== '&' && !/^\*.+\*$/.test(part)) return part;
        const em = document.createElement('em');
        em.textContent = part.replace(/\*/g, '');
        return em;
      }));
    } else {
      el.textContent = val;
    }
  });

  document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
    a.href = `tel:+${phoneIntl}`;
    const label = a.querySelector('bdi') ?? a;
    if (!label.children.length && /^[\d\s+]+$/.test(label.textContent.trim())) label.textContent = phone;
  });
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
    a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${phoneIntl}`);
  });
  // Links between the pages keep the language, and the draft while previewing.
  document.querySelectorAll('a[href]').forEach((a) => {
    const m = /^((?:index|menu|videolar)\.html)(?:\?[^#]*)?(#.*)?$/.exec(a.getAttribute('href'));
    if (m) a.setAttribute('href', `${m[1]}?lang=${lang}${isDraft ? '&taslak=1' : ''}${m[2] ?? ''}`);
  });
  document.querySelectorAll('[data-video-link]').forEach((a) => { a.hidden = !VIDEOS.length; });
  document.querySelectorAll('[data-photo]').forEach((img) => {
    const src = SITE.photos?.[img.dataset.photo];
    if (src) img.src = src;
  });

  let bar = document.querySelector('.notice-bar');
  const n = SITE.notice;
  const today = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
  const msg = n?.active && (!n.until || n.until >= today) ? n.text?.[lang] || n.text?.tr || '' : '';
  if (msg && !bar) {
    bar = document.createElement('p');
    bar.className = 'notice-bar';
    document.body.prepend(bar);
  }
  if (bar) { bar.textContent = msg; bar.hidden = !msg; }

  if (isDraft && !document.querySelector('.draft-bar')) {
    const d = document.createElement('p');
    d.className = 'draft-bar';
    d.textContent = 'Önizleme: bu değişiklikler henüz yayınlanmadı.';
    document.body.append(d);
  }
}

// Keep the search-engine data in step with the panel.
const ld = document.querySelector('script[type="application/ld+json"]');
if (ld && SITE.hours?.length === 7) {
  try {
    const obj = JSON.parse(ld.textContent);
    const en = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    obj.telephone = `+${phoneIntl}`;
    obj.openingHoursSpecification = SITE.hours.flatMap((h, d) => (isShut(h) ? [] : [{
      '@type': 'OpeningHoursSpecification', dayOfWeek: en[d], opens: h.open, closes: h.close
    }]));
    ld.textContent = JSON.stringify(obj);
  } catch { /* leave the static data */ }
}
