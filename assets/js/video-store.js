// Videos picked in the panel wait here (IndexedDB) until they are published;
// they are far too big for the localStorage draft.
export const LOCAL = 'taslak:';

function store(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('hanifi', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('video');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('video', mode);
      const req = run(tx.objectStore('video'));
      tx.oncomplete = () => { open.result.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error); };
    };
  });
}

export const saveVideo = (id, blob) => store('readwrite', (s) => s.put(blob, id));
export const loadVideo = (id) => store('readonly', (s) => s.get(id));
export const dropVideo = (id) => store('readwrite', (s) => s.delete(id));

// A playable address for a published file or for one still in the draft.
export async function videoUrl(src) {
  if (!src.startsWith(LOCAL)) return src;
  const blob = await loadVideo(src.slice(LOCAL.length)).catch(() => null);
  return blob ? URL.createObjectURL(blob) : '';
}
