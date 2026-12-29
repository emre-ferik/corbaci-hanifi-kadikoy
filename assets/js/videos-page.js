import { LANGUAGES } from './i18n.js?v=20';
import { VIDEOS, applyShared } from './site-data.js?v=20';
import { videoCard } from './video-dialog.js?v=20';

let lang = 'tr';
try {
  const saved = new URLSearchParams(location.search).get('lang') || localStorage.getItem('hanifi_lang');
  if (LANGUAGES.some((l) => l.code === saved)) lang = saved;
} catch { /* storage blocked */ }

function render() {
  document.getElementById('video-grid').replaceChildren(...VIDEOS.map((v, i) => videoCard(v, lang, i > 3)));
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
