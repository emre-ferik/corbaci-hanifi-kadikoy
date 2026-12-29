// Poster cards that open a full-size player. Used on the home and videos pages.
import { text } from './site-data.js?v=20';
import { videoUrl } from './video-store.js?v=20';

const titleOf = (v, lang) => (lang !== 'tr' && v.i18n?.[lang]?.title) || v.title;
let dialog;

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'video-dialog';
  dialog.innerHTML = `
  <div class="video-dialog-head"><p></p><button type="button" class="btn btn-sm btn-outline-light"></button></div>
  <video controls playsinline></video>`;
  const player = dialog.querySelector('video');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { player.pause(); player.removeAttribute('src'); player.load(); });
  document.body.append(dialog);
}

async function open(v, lang) {
  if (!dialog) build();
  const player = dialog.querySelector('video');
  dialog.querySelector('p').textContent = titleOf(v, lang);
  dialog.querySelector('button').textContent = text(lang, 'close');
  player.poster = v.poster ?? '';
  dialog.showModal();
  player.src = await videoUrl(v.src);
  player.play().catch(() => { /* the visitor can press play */ });
}

export function videoCard(v, lang, lazy = true) {
  const li = document.createElement('li');
  li.innerHTML = `
      <button type="button" class="video-card">
        <span class="video-card-frame"><img alt="" width="576" height="720" decoding="async">
          <span class="video-card-play" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span>
        </span>
        <span class="video-card-title"></span>
      </button>`;
  const img = li.querySelector('img');
  if (lazy) img.loading = 'lazy';
  if (v.poster) img.src = v.poster;
  li.querySelector('.video-card-title').textContent = titleOf(v, lang);
  li.querySelector('button').addEventListener('click', () => open(v, lang));
  return li;
}
