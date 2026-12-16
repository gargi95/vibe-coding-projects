/* ---------- cover photos ---------- */
/* Photos live in IndexedDB because localStorage is capped at about 5 MB. A photo is never
   changed after it is stored: a new upload gets a new key. So Undo only has to restore the
   book, and photos that no book points to are cleared the next time the page opens. */
const covers = new Map();
const CW = 480,
  CH = 706,
  COVER_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
const coverUrl = (b) => (b.cover && covers.get(b.cover)) || '';
const openDb = () =>
  new Promise((ok, no) => {
    const r = indexedDB.open('reading-atlas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('covers');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error('blocked'));
  });
async function coverTx(mode, fn) {
  const d = await openDb();
  try {
    return await new Promise((ok, no) => {
      const t = d.transaction('covers', mode),
        r = fn(t.objectStore('covers'));
      t.oncomplete = () => ok(r);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally {
    d.close();
  }
}
async function putCovers(o) {
  for (const k in o) covers.set(k, o[k]);
  try {
    await coverTx('readwrite', (s) => {
      for (const k in o) s.put(o[k], k);
    });
    return true;
  } catch {
    return false;
  }
}
async function loadCovers(clean) {
  try {
    const got = await coverTx('readonly', (s) => ({ k: s.getAllKeys(), v: s.getAll() }));
    got.k.result.forEach((k, i) => {
      if (COVER_OK.test(got.v.result[i])) covers.set(k, got.v.result[i]);
    });
    if (clean) {
      const used = new Set(db.books.map((b) => b.cover)),
        old = got.k.result.filter((k) => !used.has(k));
      if (old.length)
        await coverTx('readwrite', (s) =>
          old.forEach((k) => {
            s.delete(k);
            covers.delete(k);
          }),
        );
    }
  } catch {
    /* no IndexedDB here: drawn covers still work */
  }
}
async function readPhoto(f) {
  if (!f || f.size > 40e6) throw new Error('size');
  const u = URL.createObjectURL(f);
  try {
    const i = new Image();
    i.src = u;
    await i.decode();
    if (!i.naturalWidth) throw new Error('empty');
    const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(i.naturalWidth * k));
    c.height = Math.max(1, Math.round(i.naturalHeight * k));
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    return { c, z: 1, x: 0.5, y: 0.5 };
  } finally {
    URL.revokeObjectURL(u);
  }
}
/* x and y say where the crop sits, from 0 (left or top edge) to 1 (right or bottom edge) */
const cropBox = (p, W, H) => {
  const k = Math.max(W / p.c.width, H / p.c.height) * p.z,
    w = p.c.width * k,
    h = p.c.height * k;
  return { w, h, left: (W - w) * p.x, top: (H - h) * p.y };
};
function drawCrop(p, c) {
  const g = c.getContext('2d'),
    b = cropBox(p, c.width, c.height);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(p.c, b.left, b.top, b.w, b.h);
}
function bake(p) {
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  drawCrop(p, c);
  return c.toDataURL('image/jpeg', 0.84);
}
/* The shelf colour closest to most of the photo. Only the middle counts, because the edges
   often show the table the book is lying on. */
function nearestColour(p) {
  const c = document.createElement('canvas');
  c.width = 12;
  c.height = 18;
  drawCrop(p, c);
  const d = c.getContext('2d').getImageData(3, 4, 6, 10).data,
    pal = Object.entries(COL).map(([k, v]) => [
      k,
      [1, 3, 5].map((i) => parseInt(v[0].slice(i, i + 2), 16)),
    ]),
    n = {};
  for (let i = 0; i < d.length; i += 4) {
    let best = '',
      m = 1e9;
    for (const [k, q] of pal) {
      const e = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2;
      if (e < m) {
        m = e;
        best = k;
      }
    }
    n[best] = (n[best] || 0) + 1;
  }
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
}
