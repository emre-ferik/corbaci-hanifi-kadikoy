import { LANGUAGES } from './i18n.js?v=19';
import { VIDEOS, text, applyShared } from './site-data.js?v=19';
import { videoUrl } from './video-store.js?v=19';

let lang = 'tr';
try {
  const saved = new URLSearchParams(location.search).get('lang') || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) lang = saved;
} catch { /* storage blocked */ }

const titleOf = (v) => (lang !== 'tr' && v.i18n?.[lang]?.title) || v.title;

const dialog = document.createElement('dialog');
dialog.className = 'video-dialog';
dialog.innerHTML = `
  <div class="video-dialog-head"><p></p><button type="button" class="btn btn-sm btn-outline-light"></button></div>
  <video controls playsinline></video>`;
const player = dialog.querySelector('video');
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { player.pause(); player.removeAttribute('src'); player.load(); });
document.body.append(dialog);

async function play(v) {
  dialog.querySelector('p').textContent = titleOf(v);
  dialog.querySelector('button').textContent = text(lang, 'close');
  player.poster = v.poster ?? '';
  dialog.showModal();
  player.src = await videoUrl(v.src);
  player.play().catch(() => { /* the visitor can press play */ });
}

function render() {
  document.getElementById('video-grid').replaceChildren(...VIDEOS.map((v, i) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <button type="button" class="video-card">
        <span class="video-card-frame"><img alt="" width="576" height="720" decoding="async">
          <span class="video-card-play" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span>
        </span>
        <span class="video-card-title"></span>
      </button>`;
    const img = li.querySelector('img');
    if (i > 3) img.loading = 'lazy';
    if (v.poster) img.src = v.poster;
    li.querySelector('.video-card-title').textContent = titleOf(v);
    li.querySelector('button').addEventListener('click', () => play(v));
    return li;
  }));
}

function applyLang(code) {
  const meta = LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
  lang = meta.code;
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
  try { localStorage.setItem('hanifi_lang', lang); } catch { /* storage blocked */ }
  document.querySelector('[data-lang-select]').value = lang;
  applyShared(lang);
  render();
}

document.querySelector('[data-lang-select]').addEventListener('change', (e) => applyLang(e.target.value));
applyLang(lang);
