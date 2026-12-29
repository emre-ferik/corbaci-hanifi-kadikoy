// Shop panel. Edits a draft of assets/data/site.json in this browser and
// publishes it as one commit, which puts it live through GitHub Pages.
import { UI_STRINGS } from './i18n.js?v=20';
import { LOCAL, saveVideo, loadVideo, dropVideo, videoUrl } from './video-store.js?v=20';
import { DATA_URL, DRAFT_KEY, SITE, hoursText } from './site-data.js?v=20';

const REPO = 'emre-ferik/corbaci-hanifi-kadikoy';
const API = `https://api.github.com/repos/${REPO}`;
const TOKEN_KEY = 'hanifi_anahtar';
const DEMO = new URLSearchParams(location.search).has('dene');
const LANGS = [['en', 'İngilizce'], ['de', 'Almanca'], ['ru', 'Rusça'], ['ar', 'Arapça'], ['fr', 'Fransızca']];
const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

const TEXT_GROUPS = [
  ['Açılış', [['heroEyebrow', 'Üst satır'], ['heroTitle', 'Büyük başlık'], ['heroDesc', 'Açıklama'], ['since1985', 'Kuruluş yazısı']]],
  ['En sevilenler', [['featuredHeading', 'Başlık']]],
  ['Bugün ne yesek', [['mealHeading', 'Başlık'], ['mealNote', 'Açıklama']]],
  ['Ana sayfadaki videolar', [['homeVideos', 'Başlık']]],
  ['Adres bölümü', [['visitHeading', 'Başlık'], ['signCaption', 'Fotoğraf altı yazısı'], ['visitPayVal', 'Ödeme yolları'], ['visitPressVal', 'Basında']]],
  ['Menü sayfası', [['menuHeading', 'Başlık'], ['menuLead', 'Açıklama'], ['hospitalityText', 'İkram notu']]],
  ['Sayfa altı', [['footerDesc', 'Kısa tanıtım']]]
];
const PHOTO_SLOTS = [
  ['dukkan-giris', 'Adres bölümü: dükkân fotoğrafı', 760, 1380]
];

const app = document.getElementById('app');
const clone = (o) => JSON.parse(JSON.stringify(o));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lira = (v) => (v == null ? 'fiyat yok' : `${new Intl.NumberFormat('tr-TR').format(v)} ₺`);
const slug = (s) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'urun';

// Small DOM helper; text always goes in as text, never as HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
}

let token = '';
let base = null;     // published data
let baseSha = '';    // its git blob id, to notice someone else's publish
let data = null;     // draft being edited
let tab = 'menu';
let query = '';
let busy = false;

/* ---------- GitHub ---------- */
class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError(0, 'İnternet bağlantısı yok. Değişikliklerin bu cihazda duruyor, bağlanınca tekrar dene.');
  }
  if (res.ok) return res.json();
  const msg = {
    401: 'Giriş anahtarı geçersiz ya da süresi dolmuş. Emre’den yeni anahtar iste.',
    403: 'Bu anahtarın yayınlama izni yok ya da kısa sürede çok işlem yapıldı. Biraz sonra dene; olmazsa Emre’ye sor.',
    404: 'Bu anahtar siteye erişemiyor. Emre’den doğru anahtarı iste.'
  }[res.status] ?? `Yayın sunucusu hata verdi (${res.status}). Biraz sonra tekrar dene.`;
  throw new ApiError(res.status, msg);
}
const fromB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function loadPublished(ref = 'main') {
  const f = await api(`/contents/${DATA_URL}?ref=${ref}`);
  return { sha: f.sha, data: JSON.parse(fromB64(f.content)) };
}

/* ---------- Draft ---------- */
function saveDraft() {
  try {
    if (same(data, base)) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify({ sha: baseSha, base, data }));
  } catch {
    toast('Taslak bu cihaza sığmadı. Fotoğrafları birkaç kerede yayınla.');
  }
  renderBar();
}
const change = (fn) => { fn(); saveDraft(); };

const allItems = (d) => d.menu.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.id })));

// Plain Turkish list of what differs from the live site.
function listChanges() {
  const out = [];
  const old = new Map(allItems(base).map((i) => [i.id, i]));
  const now = new Map(allItems(data).map((i) => [i.id, i]));
  for (const [id, i] of now) {
    const o = old.get(id);
    if (!o) { out.push(`Yeni ürün: ${i.name}, ${lira(i.price)}`); continue; }
    if (o.name !== i.name) out.push(`Ad: ${o.name} → ${i.name}`);
    if (o.price !== i.price) out.push(`${i.name}: ${lira(o.price)} → ${lira(i.price)}`);
    if ((o.oldPrice ?? null) !== (i.oldPrice ?? null)) out.push(`${i.name}: üstü çizili fiyat ${i.oldPrice ? lira(i.oldPrice) : 'kaldırıldı'}`);
    if (!!o.soldOut !== !!i.soldOut) out.push(`${i.name}: ${i.soldOut ? 'tükendi' : 'yeniden var'}`);
    if (!!o.hidden !== !!i.hidden) out.push(`${i.name}: ${i.hidden ? 'menüden gizlendi' : 'menüde gösteriliyor'}`);
    if ((o.img ?? '') !== (i.img ?? '')) out.push(`${i.name}: fotoğraf ${i.img ? 'değişti' : 'kaldırıldı'}`);
    if (o.cat !== i.cat) out.push(`${i.name}: bölümü değişti`);
    if ((o.desc ?? '') !== (i.desc ?? '') || (o.weight ?? '') !== (i.weight ?? '')) out.push(`${i.name}: açıklama ya da gramaj değişti`);
    if (!same(o.i18n ?? {}, i.i18n ?? {})) out.push(`${i.name}: diğer diller değişti`);
  }
  for (const [id, o] of old) if (!now.has(id)) out.push(`Silindi: ${o.name}`);
  const catInfo = (d) => d.menu.map(({ items, ...c }) => c);
  if (!same(catInfo(base), catInfo(data))) out.push('Menü bölümleri değişti');
  const order = (d) => d.menu.map((c) => c.items.map((i) => i.id).filter((id) => old.has(id) && now.has(id)));
  if (!same(order(base), order(data)) && !out.some((x) => x.includes('bölümü değişti') || x.includes('Menü bölümleri'))) out.push('Ürün sırası değişti');
  if (!same(base.hours, data.hours)) out.push(`Saatler: ${hoursText(data.hours, 'tr')}`);
  if (!!base.tempClosed !== !!data.tempClosed) out.push(data.tempClosed ? 'Dükkân geçici olarak kapalı görünecek' : 'Dükkân yeniden açık');
  if (!same(base.notice, data.notice)) out.push(data.notice.active ? `Duyuru: ${data.notice.text.tr}` : 'Duyuru kapalı');
  if (base.phone !== data.phone) out.push(`Telefon: ${data.phone}`);
  if (!!base.snow !== !!data.snow) out.push(`Kar yağışı ${data.snow ? 'açıldı' : 'kapatıldı'}`);
  if (!same(base.picks, data.picks)) out.push('Ana sayfadaki yemekler değişti');
  if (!same(base.favorites, data.favorites)) out.push('En Sevilenler listesi değişti');
  const vids = (d) => new Map((d.videos ?? []).map((v) => [v.id, v]));
  const oldV = vids(base), nowV = vids(data);
  for (const [id, v] of nowV) {
    if (!oldV.has(id)) out.push(`Yeni video: ${v.title}`);
    else if (!same(oldV.get(id), v)) out.push(`Video düzenlendi: ${v.title}`);
  }
  for (const [id, v] of oldV) if (!nowV.has(id)) out.push(`Video silindi: ${v.title}`);
  const vOrder = (d, other) => (d.videos ?? []).map((v) => v.id).filter((id) => other.has(id));
  if (!same(vOrder(base, nowV), vOrder(data, oldV))) out.push('Video sırası değişti');
  if (!same(base.photos ?? {}, data.photos ?? {})) out.push('Site fotoğrafları değişti');
  for (const [title, keys] of TEXT_GROUPS) {
    if (keys.some(([k]) => !same(base.texts?.[k] ?? {}, data.texts?.[k] ?? {}))) out.push(`Yazılar: ${title}`);
  }
  if (!out.length && !same(base, data)) out.push('Küçük düzenlemeler');
  return out;
}

function findProblem() {
  for (const c of data.menu) {
    if (!c.name.trim()) return 'Adı boş olan bir menü bölümü var.';
    for (const i of c.items) {
      if (!i.name.trim()) return `“${c.name}” bölümünde adı boş bir ürün var.`;
      if (i.price != null && !(i.price > 0 && i.price < 100000)) return `${i.name}: fiyatı kontrol et.`;
    }
  }
  if (data.videos.some((v) => !v.title.trim())) return 'Başlığı boş olan bir video var.';
  if (data.hours.some((d) => !d.closed && (!d.open || !d.close))) return 'Saatlerde boş bırakılmış bir gün var.';
  if (data.phone.replace(/\D/g, '').length < 10) return 'Telefon numarası eksik görünüyor.';
  if (data.notice.active && !data.notice.text.tr.trim()) return 'Duyuru açık ama yazısı boş.';
  return '';
}

/* ---------- Publishing ---------- */
async function commit(next, message, files, onFile) {
  const tree = [];
  for (const [n, f] of files.entries()) {
    onFile(n + 1, files.length);
    const blob = await api('/git/blobs', { method: 'POST', body: { content: f.b64, encoding: 'base64' } });
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const json = await api('/git/blobs', { method: 'POST', body: { content: `${JSON.stringify(next, null, 1)}\n`, encoding: 'utf-8' } });
  tree.push({ path: DATA_URL, mode: '100644', type: 'blob', sha: json.sha });
  // Someone may push between reading and writing the branch; try again if so.
  for (let attempt = 0; ; attempt++) {
    const head = (await api('/git/ref/heads/main')).object.sha;
    const parent = await api(`/git/commits/${head}`);
    const t = await api('/git/trees', { method: 'POST', body: { base_tree: parent.tree.sha, tree } });
    const c = await api('/git/commits', { method: 'POST', body: { message, tree: t.sha, parents: [head] } });
    try {
      await api('/git/refs/heads/main', { method: 'PATCH', body: { sha: c.sha, force: false } });
      return json.sha;
    } catch (e) {
      if (e.status !== 422 || attempt >= 2) throw e;
    }
  }
}

// New photos sit in the draft as data: URLs; give each one a file of its own.
function takePhotos(next) {
  const files = [];
  const stamp = Date.now().toString(36);
  const move = (src, name) => {
    const m = /^data:image\/(webp|jpeg);base64,(.+)$/.exec(src ?? '');
    if (!m) return src;
    const path = `assets/foto/${name}-${stamp}.${m[1] === 'webp' ? 'webp' : 'jpg'}`;
    files.push({ path, b64: m[2] });
    return path;
  };
  next.menu.forEach((c) => c.items.forEach((i) => { if (i.img) i.img = move(i.img, i.id); }));
  next.videos.forEach((v) => { v.poster = move(v.poster, `video-${v.id}`); });
  Object.keys(next.photos ?? {}).forEach((k) => { next.photos[k] = move(next.photos[k], k); });
  return files;
}

async function takeVideos(next) {
  const files = [];
  for (const v of next.videos) {
    if (!v.src.startsWith(LOCAL)) continue;
    const blob = await loadVideo(v.src.slice(LOCAL.length)).catch(() => null);
    if (!blob) throw new ApiError(0, `“${v.title}” videosu bu cihazda bulunamadı. Videoyu silip yeniden ekle.`);
    v.src = `assets/foto/${v.src.slice(LOCAL.length)}.mp4`;
    files.push({ path: v.src, b64: await new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onload = () => resolve(rd.result.slice(rd.result.indexOf(',') + 1));
      rd.onerror = () => reject(rd.error);
      rd.readAsDataURL(blob);
    }) });
  }
  return files;
}

async function waitLive(stamp, status) {
  const until = Date.now() + 5 * 60 * 1000;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 6000));
    try {
      const live = await (await fetch(`${DATA_URL}?t=${Date.now()}`, { cache: 'no-store' })).json();
      if (live.updatedAt === stamp) return true;
    } catch { /* keep waiting */ }
    status.textContent = 'Kaydedildi. Site güncelleniyor, genelde 1–2 dakika sürer…';
  }
  return false;
}

function openPublish() {
  const problem = findProblem();
  if (problem) { toast(problem); return; }
  const changes = listChanges();
  const status = h('p', { role: 'status', className: 'help' });
  const go = h('button', { className: 'btn btn-main', type: 'button', onclick: () => run(false) }, 'Yayınla');
  const force = h('button', { className: 'btn', type: 'button', hidden: true, onclick: () => run(true) }, 'Yine de benimkini yayınla');
  const refresh = h('button', { className: 'btn', type: 'button', hidden: true, onclick: async () => {
    localStorage.removeItem(DRAFT_KEY);
    location.reload();
  } }, 'Benimkini sil, sitedekini al');
  const dlg = dialog('Bunlar yayınlanacak', [
    h('ul', { className: 'changes' }, changes.map((c) => h('li', {}, c))),
    status,
    h('div', { className: 'dlg-foot' }, go, force, refresh)
  ]);

  async function run(overwrite) {
    if (busy) return;
    if (DEMO) { status.textContent = 'Deneme modundasın, yayınlama kapalı.'; return; }
    busy = true;
    go.hidden = true; force.hidden = true; refresh.hidden = true;
    status.className = 'help';
    status.textContent = 'Kaydediliyor…';
    try {
      const live = await loadPublished();
      if (!overwrite && live.sha !== baseSha) {
        status.className = 'warn';
        status.textContent = 'Sen düzenlerken siteye başka bir cihazdan yayın yapılmış. Seninkini yayınlarsan o değişiklikler kaybolur.';
        force.hidden = false; refresh.hidden = false;
        return;
      }
      const next = clone(data);
      const files = [...takePhotos(next), ...await takeVideos(next)];
      next.updatedAt = new Date().toISOString();
      const head = changes.length === 1 ? changes[0] : `${changes[0]} ve ${changes.length - 1} değişiklik daha`;
      const sha = await commit(next, `Panel: ${head}\n\n${changes.map((c) => `- ${c}`).join('\n')}`, files, (n, all) => {
        status.textContent = `Yükleniyor (${n}/${all})… Bu sayfayı kapatma.`;
      });
      for (const v of data.videos) if (v.src.startsWith(LOCAL)) dropVideo(v.src.slice(LOCAL.length)).catch(() => {});
      // The published state is known now, so editing can go on while the site builds.
      base = next; baseSha = sha; data = clone(base);
      saveDraft(); render();
      busy = false;
      status.textContent = 'Kaydedildi. Site güncelleniyor, genelde 1–2 dakika sürer…';
      const ok = await waitLive(next.updatedAt, status);
      status.textContent = ok
        ? 'Tamam, değişiklikler canlıda.'
        : 'Kaydedildi ama site henüz güncellenmedi. Birkaç dakika sonra siteye bak; hâlâ eskiyse Emre’ye yaz.';
    } catch (e) {
      status.className = 'error';
      status.textContent = e.message;
      if (e.status === 401) forgetToken(); else go.hidden = false;
    } finally {
      busy = false;
    }
  }
  return dlg;
}

/* ---------- Shared UI ---------- */
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = h('p', { className: 'toast', role: 'status' }, msg);
  (document.querySelector('dialog[open]') ?? document.body).append(el);
  setTimeout(() => el.remove(), 4500);
}

function dialog(title, body, onClose) {
  const dlg = h('dialog', { 'aria-label': title },
    h('div', { className: 'dlg-head' },
      h('h2', {}, title),
      h('button', { className: 'btn btn-sm', type: 'button', onclick: () => { if (!busy) dlg.close(); } }, 'Kapat')),
    h('div', { className: 'dlg-body' }, body));
  dlg.addEventListener('cancel', (e) => { if (busy) e.preventDefault(); });
  dlg.addEventListener('close', () => { dlg.remove(); onClose?.(); });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
}

const field = (label, input, hint) => h('label', { className: 'field' }, label, hint && h('small', {}, hint), input);
const input = (value, set, props = {}) =>
  h('input', { type: 'text', value: value ?? '', ...props, oninput: (e) => change(() => set(e.target.value)) });
const area = (value, set, props = {}) =>
  h('textarea', { value: value ?? '', ...props, oninput: (e) => change(() => set(e.target.value)) });
const check = (label, on, set) => h('label', { className: 'check' },
  h('input', { type: 'checkbox', checked: !!on, onchange: (e) => change(() => set(e.target.checked)) }), label);
const priceInput = (value, set, label) => h('input', {
  type: 'text', inputMode: 'numeric', value: value ?? '', 'aria-label': label, placeholder: '—',
  oninput: (e) => {
    const n = e.target.value.replace(/\D/g, '');
    if (n !== e.target.value) e.target.value = n;
    change(() => set(n ? Number(n) : null));
  }
});
const setOrDelete = (obj, key, v) => { if (v) obj[key] = v; else delete obj[key]; };

function otherLangs(obj, parts) {
  return h('details', {}, h('summary', {}, 'Diğer diller'),
    LANGS.map(([l, name]) => parts.map(([key, label, long]) => {
      const set = (v) => {
        obj.i18n ??= {};
        obj.i18n[l] ??= {};
        setOrDelete(obj.i18n[l], key, v);
      };
      return field(`${name}: ${label}`, (long ? area : input)(obj.i18n?.[l]?.[key], set, { dir: 'auto' }));
    })));
}

async function readPhoto(file, w, hgt) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.max(w / img.naturalWidth, hgt / img.naturalHeight);
    const sw = w / k, sh = hgt / k;
    const c = h('canvas', { width: w, height: hgt });
    c.getContext('2d').drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, hgt);
    const webp = c.toDataURL('image/webp', 0.82);
    return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', 0.84);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function photoField(src, w, hgt, onPick, onRemove, removeLabel) {
  const img = h('img', { src: src || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: '' });
  const remove = h('button', { type: 'button', className: 'btn btn-sm btn-danger', hidden: !src, onclick: () => {
    img.src = onRemove() || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    remove.hidden = true;
  } }, removeLabel);
  return h('div', { className: 'photo-edit' }, img, h('div', {},
    h('label', { className: 'field' }, 'Fotoğraf seç', h('small', {}, 'Ortası alınır, kenarlar kırpılır.'),
      h('input', { type: 'file', accept: 'image/*', onchange: async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          const out = await readPhoto(f, w, hgt);
          img.src = out;
          remove.hidden = false;
          change(() => onPick(out));
        } catch {
          toast('Bu fotoğraf açılamadı. JPG ya da PNG dene.');
        }
      } })), remove));
}

/* ---------- Menu ---------- */
function moveIn(list, i, step) {
  const j = i + step;
  if (j < 0 || j >= list.length) return false;
  [list[i], list[j]] = [list[j], list[i]];
  return true;
}

function newId(name, taken) {
  const s = slug(name);
  let id = s;
  for (let n = 2; taken.has(id); n++) id = `${s}-${n}`;
  return id;
}

function editItem(cat, item) {
  const before = { name: item.name, desc: item.desc ?? '' };
  const stale = h('p', { className: 'warn', hidden: true },
    'Türkçesini değiştirdin; diğer dillerde eski yazı duruyor. ',
    h('button', { type: 'button', className: 'btn btn-sm', onclick: () => {
      change(() => { delete item.i18n; });
      dlg.close(); editItem(cat, item);
    } }, 'Eski çevirileri sil'));
  const mark = () => {
    stale.hidden = !(Object.keys(item.i18n ?? {}).length && (item.name !== before.name || (item.desc ?? '') !== before.desc));
  };
  const listToggle = (key) => (on) => {
    data[key] = data[key].filter((x) => x !== item.id);
    if (on) data[key].push(item.id);
  };
  const order = (step) => () => {
    change(() => { if (!moveIn(cat.items, cat.items.indexOf(item), step)) toast(step < 0 ? 'Zaten en üstte.' : 'Zaten en altta.'); });
  };
  const dlg = dialog(item.name || 'Yeni ürün', [
    photoField(item.img, 800, 800, (v) => { item.img = v; }, () => { change(() => { delete item.img; }); return ''; }, 'Fotoğrafı kaldır'),
    field('Ad', input(item.name, (v) => { item.name = v; mark(); })),
    h('div', { className: 'two' },
      field('Fiyat (₺)', priceInput(item.price, (v) => { item.price = v; }), 'Boşsa “Fiyatı sorunuz” yazar'),
      field('Eski fiyat (₺)', priceInput(item.oldPrice, (v) => setOrDelete(item, 'oldPrice', v)), 'İndirimde üstü çizili görünür')),
    field('Gramaj', input(item.weight, (v) => setOrDelete(item, 'weight', v), { placeholder: 'Örnek: 250 g' })),
    field('Açıklama', area(item.desc, (v) => { setOrDelete(item, 'desc', v); mark(); })),
    stale,
    check('Tükendi', item.soldOut, (v) => setOrDelete(item, 'soldOut', v)),
    check('Menüde gizle', item.hidden, (v) => setOrDelete(item, 'hidden', v)),
    check('Ana sayfada göster (fotoğrafı olmalı)', data.picks.includes(item.id), listToggle('picks')),
    check('En Sevilenler’de göster', data.favorites.includes(item.id), listToggle('favorites')),
    field('Menü bölümü', h('select', { onchange: (e) => change(() => {
      const to = data.menu.find((c) => c.id === e.target.value);
      cat.items.splice(cat.items.indexOf(item), 1);
      to.items.push(item);
      cat = to;
    }) }, data.menu.map((c) => h('option', { value: c.id, selected: c === cat }, c.name)))),
    otherLangs(item, [['name', 'ad'], ['desc', 'açıklama', true]]),
    h('div', { className: 'dlg-foot' },
      h('button', { type: 'button', className: 'btn', onclick: order(-1) }, 'Yukarı al'),
      h('button', { type: 'button', className: 'btn', onclick: order(1) }, 'Aşağı al'),
      h('button', { type: 'button', className: 'btn btn-danger', onclick: () => {
        if (!confirm(`${item.name || 'Bu ürün'} silinsin mi? Geçici olarak kaldırmak için “Menüde gizle” yeter.`)) return;
        change(() => {
          cat.items.splice(cat.items.indexOf(item), 1);
          data.picks = data.picks.filter((x) => x !== item.id);
          data.favorites = data.favorites.filter((x) => x !== item.id);
        });
        dlg.close();
      } }, 'Ürünü sil'),
      h('button', { type: 'button', className: 'btn btn-main', onclick: () => dlg.close() }, 'Tamam'))
  ], render);
}

function addItem(cat) {
  const name = prompt(`“${cat.name}” bölümüne eklenecek ürünün adı:`)?.trim();
  if (!name) return;
  const item = { id: newId(name, new Set(allItems(data).map((i) => i.id))), name, price: null };
  change(() => cat.items.push(item));
  editItem(cat, item);
}

function editCategory(cat) {
  const dlg = dialog(cat.name, [
    field('Bölüm adı', input(cat.name, (v) => { cat.name = v; })),
    field('Kısa açıklama', input(cat.note, (v) => { cat.note = v; })),
    check('Bölümü gizle', cat.hidden, (v) => setOrDelete(cat, 'hidden', v)),
    otherLangs(cat, [['name', 'ad'], ['note', 'açıklama']]),
    h('div', { className: 'dlg-foot' },
      h('button', { type: 'button', className: 'btn', onclick: () => change(() => moveIn(data.menu, data.menu.indexOf(cat), -1)) }, 'Yukarı al'),
      h('button', { type: 'button', className: 'btn', onclick: () => change(() => moveIn(data.menu, data.menu.indexOf(cat), 1)) }, 'Aşağı al'),
      h('button', { type: 'button', className: 'btn btn-danger', onclick: () => {
        if (cat.items.length) { toast('Önce içindeki ürünleri başka bölüme taşı ya da sil.'); return; }
        change(() => data.menu.splice(data.menu.indexOf(cat), 1));
        dlg.close();
      } }, 'Bölümü sil'),
      h('button', { type: 'button', className: 'btn btn-main', onclick: () => dlg.close() }, 'Tamam'))
  ], render);
}

function bulkPrices() {
  const where = h('select', {}, h('option', { value: '' }, 'Tüm menü'), data.menu.map((c) => h('option', { value: c.id }, c.name)));
  const pct = h('input', { type: 'number', inputMode: 'decimal', value: '10', step: '1', min: '-50', max: '200' });
  const out = h('p', { className: 'help' });
  const calc = () => {
    const p = Number(pct.value);
    if (!Number.isFinite(p) || p < -50 || p > 200) return [];
    return data.menu.filter((c) => !where.value || c.id === where.value).flatMap((c) => c.items)
      .filter((i) => i.price != null).map((i) => [i, Math.max(10, Math.round((i.price * (1 + p / 100)) / 10) * 10)]);
  };
  const show = () => {
    const l = calc();
    out.textContent = l.length ? `${l.length} ürün değişecek. Örnek: ${l.slice(0, 3).map(([i, n]) => `${i.name} ${lira(i.price)} → ${lira(n)}`).join(', ')}` : 'Yüzdeyi kontrol et.';
  };
  where.addEventListener('change', show);
  pct.addEventListener('input', show);
  show();
  const dlg = dialog('Toplu fiyat değiştir', [
    field('Nerede', where),
    field('Yüzde', pct, 'Zam için 10, indirim için -10. Fiyatlar 10 ₺’ye yuvarlanır.'),
    out,
    h('div', { className: 'dlg-foot' }, h('button', { type: 'button', className: 'btn btn-main', onclick: () => {
      const l = calc();
      if (!l.length) return;
      change(() => l.forEach(([i, n]) => { i.price = n; }));
      dlg.close();
    } }, 'Uygula'))
  ], render);
}

function menuTab() {
  const list = h('div');
  const norm = (s) => slug(s).replace(/-/g, ' ');
  const draw = () => {
    const q = query.trim() ? norm(query) : '';
    list.replaceChildren(...data.menu.map((cat) => {
      const items = cat.items.filter((i) => !q || norm(i.name).includes(q));
      if (q && !items.length) return '';
      return h('section', { className: 'card' },
        h('div', { className: 'cat-head' },
          h('h3', {}, cat.name + (cat.hidden ? ' (gizli)' : '')),
          h('button', { type: 'button', className: 'btn btn-sm', onclick: () => editCategory(cat) }, 'Bölümü düzenle')),
        items.map((item) => h('div', { className: item.hidden || item.soldOut ? 'dish is-off' : 'dish' },
          item.img ? h('img', { className: 'dish-photo', src: item.img, alt: '', loading: 'lazy' }) : h('span', { className: 'dish-photo' }, 'foto yok'),
          h('button', { type: 'button', className: 'dish-open', onclick: () => editItem(cat, item) },
            h('strong', {}, item.name), h('span', {}, `Düzenle${item.soldOut ? ' (tükendi)' : ''}${item.hidden ? ' (gizli)' : ''}`)),
          h('div', { className: 'price-box' }, priceInput(item.price, (v) => { item.price = v; }, `${item.name} fiyatı`), '₺'))),
        h('button', { type: 'button', className: 'btn', onclick: () => addItem(cat) }, '+ Ürün ekle'));
    }));
  };
  draw();
  return [
    h('h2', {}, 'Menü ve fiyatlar'),
    h('p', { className: 'help' }, 'Fiyatı kutuya yaz. Fotoğraf, açıklama ve “tükendi” için ürüne dokun.'),
    h('div', { className: 'tools' },
      h('input', { type: 'search', placeholder: 'Ürün ara', value: query, 'aria-label': 'Ürün ara', oninput: (e) => { query = e.target.value; draw(); } }),
      h('button', { type: 'button', className: 'btn', onclick: bulkPrices }, 'Toplu fiyat değiştir'),
      h('button', { type: 'button', className: 'btn', onclick: () => {
        const name = prompt('Yeni menü bölümünün adı:')?.trim();
        if (!name) return;
        change(() => data.menu.push({ id: newId(name, new Set([...data.menu.map((c) => c.id), 'en-sevilenler'])), name, note: '', items: [] }));
        render();
      } }, '+ Bölüm ekle')),
    list
  ];
}

/* ---------- Videos ---------- */
const VIDEO_SECONDS = 90;
const VIDEO_BYTES = 20 * 1024 * 1024;

const heard = (el, ok, bad = 'error') => new Promise((resolve, reject) => {
  el.addEventListener(ok, resolve, { once: true });
  el.addEventListener(bad, () => reject(new Error('Bu video açılamadı. Videoyu WhatsApp’tan kendine gönder, oradan kaydedip onu seç.')), { once: true });
});

// H.264 plays on every phone and computer; newer iPhone recordings (HEVC) do not.
async function isPlainMp4(file) {
  const s = new TextDecoder('latin1').decode(await file.arrayBuffer());
  return s.includes('avc1') && !/hvc1|hev1|dvh1/.test(s);
}

// Plays the video once and records it smaller, as H.264.
async function shrink(v, onProgress) {
  const mime = ['video/mp4;codecs="avc1.4d401f,mp4a.40.2"', 'video/mp4;codecs="avc1.42E01F,mp4a.40.2"', 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"']
    .find((m) => window.MediaRecorder?.isTypeSupported(m));
  if (!mime) throw new Error('Bu tarayıcı videoyu küçültemiyor. Videoyu WhatsApp’tan kendine gönder, oradan kaydedip onu seç.');
  const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
  const even = (n) => Math.round((n * k) / 2) * 2;
  const canvas = h('canvas', { width: even(v.videoWidth), height: even(v.videoHeight) });
  const ctx = canvas.getContext('2d');
  const audio = new AudioContext();
  const out = audio.createMediaStreamDestination();
  audio.createMediaElementSource(v).connect(out);
  audio.resume().catch(() => {});
  const stream = canvas.captureStream(30);
  stream.addTrack(out.stream.getAudioTracks()[0]);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1_600_000, audioBitsPerSecond: 96_000 });
  const parts = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const timer = setInterval(() => {
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    onProgress(v.currentTime / v.duration);
  }, 33);
  try {
    v.currentTime = 0;
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    v.muted = false;
    await v.play().catch(() => { v.muted = true; return v.play(); });
    rec.start(1000);
    await heard(v, 'ended');
    const stopped = heard(rec, 'stop');
    rec.stop();
    await stopped;
  } finally {
    clearInterval(timer);
    v.pause();
    audio.close();
  }
  return new Blob(parts, { type: 'video/mp4' });
}

// The still picture shown before a video starts.
async function stillOf(v, at) {
  const seeked = heard(v, 'seeked');
  v.currentTime = at;
  await seeked;
  const w = 576, hgt = 720;
  const k = Math.max(w / v.videoWidth, hgt / v.videoHeight);
  const c = h('canvas', { width: w, height: hgt });
  c.getContext('2d').drawImage(v, (w - v.videoWidth * k) / 2, (hgt - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
  const webp = c.toDataURL('image/webp', 0.8);
  return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', 0.82);
}

async function addVideo(file) {
  const status = h('p', { className: 'help', role: 'status' }, 'Video açılıyor…');
  const bar = h('progress', { max: 1, value: 0 });
  let left = false;
  const dlg = dialog('Video hazırlanıyor', [status, bar], () => { left = true; });
  const v = h('video', { muted: true, playsInline: true, preload: 'auto' });
  const url = URL.createObjectURL(file);
  try {
    const ready = heard(v, 'loadeddata');
    v.src = url;
    v.load();
    await ready;
    if (!v.videoWidth) throw new Error('Bu dosyada görüntü yok. Başka bir video seç.');
    if (Number.isFinite(v.duration) && v.duration > VIDEO_SECONDS + 1) {
      throw new Error(`Video ${Math.round(v.duration)} saniye. En fazla ${VIDEO_SECONDS} saniye olabilir; telefonunda kısaltıp yeniden seç.`);
    }
    const poster = await stillOf(v, Math.min(1, (v.duration || 2) / 2));
    let blob = file;
    if (file.size > VIDEO_BYTES || !(await isPlainMp4(file))) {
      status.textContent = 'Video küçültülüyor. Videonun süresi kadar sürer, bu sayfayı açık tut.';
      blob = await shrink(v, (p) => { bar.value = p; });
    }
    if (left) return;
    const id = `video-${Date.now().toString(36)}`;
    await saveVideo(id, new Blob([blob], { type: 'video/mp4' }));
    const video = { id, title: '', src: LOCAL + id, poster };
    change(() => data.videos.unshift(video));
    dlg.close();
    render();
    editVideo(video);
  } catch (e) {
    if (left) return;
    bar.remove();
    status.className = 'error';
    status.textContent = e.name === 'QuotaExceededError' ? 'Bu cihazda yer kalmadı. Biraz yer açıp yeniden dene.' : e.message;
  } finally {
    v.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}

function editVideo(video) {
  const player = h('video', { controls: true, playsInline: true, preload: 'metadata', poster: video.poster ?? '', className: 'video-edit' });
  videoUrl(video.src).then((u) => { if (u) player.src = u; });
  const move = (step) => () => change(() => {
    if (!moveIn(data.videos, data.videos.indexOf(video), step)) toast(step < 0 ? 'Zaten en başta.' : 'Zaten en sonda.');
  });
  const dlg = dialog(video.title || 'Yeni video', [
    player,
    field('Başlık', input(video.title, (v) => { video.title = v; }, { placeholder: 'Örnek: Fırından yeni çıkan lahmacun', maxLength: 80 })),
    check('Sitede gizle', video.hidden, (v) => setOrDelete(video, 'hidden', v)),
    otherLangs(video, [['title', 'başlık']]),
    h('div', { className: 'dlg-foot' },
      h('button', { type: 'button', className: 'btn', onclick: move(-1) }, 'Öne al'),
      h('button', { type: 'button', className: 'btn', onclick: move(1) }, 'Geriye al'),
      h('button', { type: 'button', className: 'btn btn-danger', onclick: () => {
        if (!confirm(`${video.title || 'Bu video'} silinsin mi?`)) return;
        change(() => data.videos.splice(data.videos.indexOf(video), 1));
        dlg.close();
      } }, 'Videoyu sil'),
      h('button', { type: 'button', className: 'btn btn-main', onclick: () => dlg.close() }, 'Tamam'))
  ], render);
}

function videosTab() {
  return [
    h('h2', {}, 'Videolar'),
    h('p', { className: 'help' }, `Sitedeki Videolar sayfasında bu sırayla görünür. Bir video en fazla ${VIDEO_SECONDS} saniye olabilir.`),
    h('div', { className: 'tools' }, h('label', { className: 'btn btn-main btn-file' }, '+ Video ekle',
      h('input', { type: 'file', accept: 'video/*', onchange: (e) => {
        const f = e.target.files[0];
        e.target.value = '';
        if (f) addVideo(f);
      } }))),
    h('section', { className: 'card' }, data.videos.length
      ? data.videos.map((v) => h('div', { className: v.hidden ? 'dish is-off' : 'dish' },
        h('img', { className: 'dish-photo', src: v.poster ?? '', alt: '', loading: 'lazy' }),
        h('button', { type: 'button', className: 'dish-open', onclick: () => editVideo(v) },
          h('strong', {}, v.title || 'Başlık yaz'), h('span', {}, `Düzenle${v.hidden ? ' (gizli)' : ''}`))))
      : h('p', { className: 'help' }, 'Henüz video yok. Video eklenince sitede Videolar sekmesi çıkar.'))
  ];
}

/* ---------- Hours, notice, texts, look, history ---------- */
function hoursTab() {
  const preview = h('p', { className: 'warn' });
  const show = () => { preview.textContent = `Sitede: ${hoursText(data.hours, 'tr')}`; };
  const rows = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const day = data.hours[d];
    // A 24-hour list: the native time field shows AM/PM on some phones.
    const time = (key, label) => h('select', { disabled: !!day.closed, 'aria-label': `${DAYS[d]} ${label}`,
      onchange: (e) => { change(() => { day[key] = e.target.value; }); show(); } },
      [...new Set([...HALF_HOURS, day[key]])].sort().map((v) => h('option', { value: v, selected: v === day[key] }, v)));
    const open = time('open', 'açılış'), close = time('close', 'kapanış');
    return h('div', { className: 'day' }, h('strong', {}, DAYS[d]), open, close,
      check('Bu gün kapalı', day.closed, (v) => { setOrDelete(day, 'closed', v); open.disabled = v; close.disabled = v; show(); }));
  });
  show();
  return [
    h('h2', {}, 'Çalışma saatleri'),
    h('p', { className: 'help' }, 'Gece yarısını geçen kapanış, açıldığı günün satırına yazılır. Cuma 04:00, cumayı cumartesiye bağlayan gecedir.'),
    preview,
    h('section', { className: 'card' }, rows),
    h('section', { className: 'card' }, h('h3', {}, 'Geçici kapanış'),
      check('Dükkânı geçici olarak kapalı göster', data.tempClosed, (v) => { data.tempClosed = v; }),
      h('p', { className: 'help' }, 'Tatil ya da tadilat için. Nedenini Duyuru’ya yazabilirsin.'))
  ];
}

function noticeTab() {
  const n = data.notice;
  return [
    h('h2', {}, 'Duyuru'),
    h('p', { className: 'help' }, 'Tüm sayfaların en üstünde ince bir şerit olarak görünür.'),
    h('section', { className: 'card' },
      check('Duyuruyu göster', n.active, (v) => { n.active = v; }),
      field('Duyuru yazısı', area(n.text.tr, (v) => { n.text.tr = v; }, { maxLength: 160, placeholder: 'Örnek: Yılbaşı gecesi 04:00’e kadar açığız.' })),
      field('Son gün', input(n.until, (v) => { n.until = v; }, { type: 'date' }), 'Bu tarihten sonra kendiliğinden kalkar. Boş bırakabilirsin.'),
      h('details', {}, h('summary', {}, 'Diğer diller'),
        h('p', { className: 'help' }, 'Boş bırakılan dilde Türkçesi görünür.'),
        LANGS.map(([l, name]) => field(name, input(n.text[l], (v) => setOrDelete(n.text, l, v), { dir: 'auto' })))))
  ];
}

function textsTab() {
  const set = (key, lang) => (v) => {
    data.texts ??= {};
    const t = (data.texts[key] ??= {});
    if (!v.trim() || v === UI_STRINGS[lang][key]) delete t[lang]; else t[lang] = v;
    if (!Object.keys(t).length) delete data.texts[key];
  };
  const val = (key, lang) => data.texts?.[key]?.[lang] ?? UI_STRINGS[lang]?.[key] ?? '';
  return [
    h('h2', {}, 'Yazılar'),
    h('p', { className: 'help' }, 'Kutuyu tamamen silersen ilk yazı geri gelir. {hours} yazan yere çalışma saatleri kendiliğinden konur, ona dokunma.'),
    TEXT_GROUPS.map(([title, keys]) => h('details', { className: 'card' }, h('summary', {}, title),
      keys.map(([key, label]) => h('div', {},
        field(label, (val(key, 'tr').length > 45 ? area : input)(val(key, 'tr'), set(key, 'tr'))),
        /T$/.test(key) ? null : h('details', {}, h('summary', {}, 'Diğer diller'),
          LANGS.map(([l, name]) => field(name, area(val(key, l), set(key, l), { dir: 'auto' }))))))))
  ];
}

function lookTab() {
  data.photos ??= {};
  return [
    h('h2', {}, 'Görünüm ve iletişim'),
    h('section', { className: 'card' }, h('h3', {}, 'Telefon'),
      field('Telefon ve WhatsApp numarası', input(data.phone, (v) => { data.phone = v; }, { type: 'tel' }), 'Sitedeki tüm arama ve WhatsApp düğmeleri bu numarayı kullanır.')),
    h('section', { className: 'card' }, h('h3', {}, 'Kar yağışı'), check('Sitede kar yağsın', data.snow, (v) => { data.snow = v; })),
    PHOTO_SLOTS.map(([key, title, w, hgt]) => {
      const original = `assets/video/${key}.webp`;
      const own = data.photos[key];
      return h('section', { className: 'card' }, h('h3', {}, title),
        photoField(own || original, w, hgt, (v) => { data.photos[key] = v; },
          () => { change(() => { delete data.photos[key]; }); return original; }, 'İlk fotoğrafa dön'));
    })
  ];
}

function historyTab() {
  const list = h('div', {}, h('p', { className: 'help' }, 'Yükleniyor…'));
  (async () => {
    try {
      const commits = await api(`/commits?path=${DATA_URL}&per_page=15`);
      list.replaceChildren(...commits.map((c, i) => h('div', { className: 'hist' },
        h('p', {}, c.commit.message.split('\n')[0].replace(/^Panel: /, ''),
          h('small', {}, new Date(c.commit.committer.date).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }))),
        i === 0 ? h('small', {}, 'Şu an canlı') : h('button', { type: 'button', className: 'btn btn-sm', onclick: async () => {
          try {
            const old = await loadPublished(c.sha);
            change(() => { data = old.data; data.updatedAt = base.updatedAt; data.videos ??= clone(base.videos); });
            render();
            toast('O günkü hâl taslağa alındı. Canlıya almak için Yayınla’ya bas.');
          } catch (e) { toast(e.message); }
        } }, 'Buna dön'))));
    } catch (e) {
      list.replaceChildren(h('p', { className: 'error' }, e.message));
    }
  })();
  return [
    h('h2', {}, 'Geçmiş'),
    h('p', { className: 'help' }, 'Yanlış bir şey yayınladıysan eski bir hâle dönebilirsin. Önce taslağa gelir, sen yayınlamadan site değişmez.'),
    h('section', { className: 'card' }, list)
  ];
}

const TABS = [['menu', 'Menü', menuTab], ['videos', 'Videolar', videosTab], ['hours', 'Saatler', hoursTab], ['notice', 'Duyuru', noticeTab], ['texts', 'Yazılar', textsTab], ['look', 'Görünüm', lookTab], ['history', 'Geçmiş', historyTab]];

/* ---------- Shell ---------- */
function renderBar() {
  const bar = document.querySelector('.bar');
  if (!bar) return;
  const n = same(base, data) ? 0 : listChanges().length;
  bar.querySelector('p').textContent = n ? `${n} değişiklik, henüz yayınlanmadı` : 'Site güncel';
  bar.querySelectorAll('button').forEach((b) => { b.disabled = !n; });
}

function render() {
  const y = window.scrollY;
  const view = TABS.find(([id]) => id === tab)[2];
  app.replaceChildren(
    h('header', { className: 'top' },
      h('div', { className: 'top-row' }, h('h1', {}, DEMO ? 'Hanifi Yönetim (deneme)' : 'Hanifi Yönetim'),
        h('span', {}, h('a', { href: 'index.html', target: '_blank' }, 'Siteyi aç'), '\u00a0\u00a0\u00a0',
          h('button', { type: 'button', className: 'link', onclick: () => { forgetToken(); location.reload(); } }, 'Çıkış'))),
      h('nav', { className: 'tabs', role: 'tablist' }, TABS.map(([id, label]) => h('button', {
        type: 'button', role: 'tab', 'aria-selected': String(id === tab), onclick: () => { tab = id; render(); window.scrollTo(0, 0); }
      }, label)))),
    h('main', {}, view()),
    h('footer', { className: 'bar' }, h('div', { className: 'bar-row' }, h('p', { role: 'status' }),
      h('button', { type: 'button', className: 'btn', onclick: () => {
        if (!confirm('Yayınlanmamış tüm değişiklikler silinsin mi?')) return;
        data = clone(base); saveDraft(); render();
      } }, 'Vazgeç'),
      h('button', { type: 'button', className: 'btn', onclick: () => window.open(`${{ menu: 'menu', videos: 'videolar' }[tab] ?? 'index'}.html?taslak=1&lang=tr`, '_blank') }, 'Önizle'),
      h('button', { type: 'button', className: 'btn btn-main', onclick: openPublish }, 'Yayınla'))));
  renderBar();
  window.scrollTo(0, y);
}

function forgetToken() {
  token = '';
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

async function start() {
  const live = DEMO ? { sha: 'deneme', data: clone(SITE) } : await loadPublished();
  live.data.videos ??= [];
  base = live.data; baseSha = live.sha; data = clone(base);
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (draft?.data?.menu && !same(draft.data, base)) {
      // Keep the draft's own starting point, so a publish from elsewhere is noticed.
      data = draft.data; baseSha = draft.sha; base = draft.base ?? base;
      // Drafts from before the videos page must not wipe the published videos.
      data.videos ??= clone(live.data.videos);
      base.videos ??= clone(live.data.videos);
    }
  } catch { /* no draft */ }
  render();
}

// Pasting from a chat can bring line breaks, invisible characters or words along.
const KEY_LENGTH = 93;
function readKey(raw) {
  const clean = raw.replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
  const find = (s) => s.match(/github_pat_\w+/)?.[0] ?? '';
  const whole = find(clean);
  return whole.length >= KEY_LENGTH ? whole : find(clean.replace(/\s+/g, '')).slice(0, KEY_LENGTH);
}

function renderLogin(message = '') {
  const err = h('p', { className: 'error', role: 'alert' }, message);
  const pass = h('input', { type: 'password', name: 'password', autocomplete: 'current-password', autocapitalize: 'off', spellcheck: false, required: true });
  const keep = h('input', { type: 'checkbox', checked: true });
  const btn = h('button', { className: 'btn btn-main', type: 'submit' }, 'Giriş yap');
  app.replaceChildren(h('form', { className: 'login', onsubmit: async (e) => {
    e.preventDefault();
    err.textContent = '';
    token = readKey(pass.value);
    if (!token) {
      err.textContent = 'Bu, giriş anahtarı değil. Anahtar github_pat_ ile başlar. Emre’nin gönderdiği metni baştan sona kopyalayıp yapıştır.';
      return;
    }
    if (token.length < KEY_LENGTH) {
      err.textContent = `Anahtar eksik kopyalanmış: ${KEY_LENGTH} karakter olmalı, ${token.length} karakter geldi. Tamamını yeniden kopyala.`;
      return;
    }
    btn.disabled = true;
    try {
      // A stray blob is never published; creating one proves the key may write.
      await api('/git/blobs', { method: 'POST', body: { content: 'giris', encoding: 'utf-8' } });
      (keep.checked ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
      await start();
    } catch (ex) {
      forgetToken();
      err.textContent = ex.message;
      btn.disabled = false;
    }
  } }, h('div', { className: 'card' },
    h('h1', {}, 'Hanifi Yönetim'),
    h('p', { className: 'help' }, 'Menüyü, fiyatları ve saatleri buradan değiştirirsin.'),
    h('input', { type: 'text', name: 'username', autocomplete: 'username', value: 'hanifi', hidden: true, readOnly: true }),
    field('Giriş anahtarı', pass, 'Emre’nin verdiği uzun anahtar, github_pat_ ile başlar'),
    h('label', { className: 'check' }, h('input', { type: 'checkbox', onchange: (e) => { pass.type = e.target.checked ? 'text' : 'password'; } }), 'Anahtarı göster'),
    h('label', { className: 'check' }, keep, 'Bu cihazda açık kal'),
    btn, err)));
}

window.addEventListener('beforeunload', (e) => { if (busy) e.preventDefault(); });

token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
if (DEMO) start();
else if (!token) renderLogin();
else start().catch((e) => {
  if (e.status === 401) forgetToken();
  renderLogin(e.message);
});
