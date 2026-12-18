/* ---------- state and storage ---------- */
const str = (v, m) => (typeof v === 'string' ? v.slice(0, m) : '');
const num = (v, a, b) => {
  v = Math.round(Number(v));
  return Number.isFinite(v) && v >= a && v <= b ? v : 0;
};
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v));
function norm(b) {
  if (!b || typeof b !== 'object' || !str(b.title, 200).trim()) return null;
  const nt = b.notes && typeof b.notes === 'object' ? b.notes : {},
    h = hash(str(b.title, 200));
  return {
    id: /^[\w-]{1,40}$/.test(b.id) ? b.id : uid(),
    title: str(b.title, 200).trim(),
    author: str(b.author, 160).trim(),
    year:
      Number.isInteger(+b.year) && b.year !== '' && b.year != null && Math.abs(+b.year) <= 2200
        ? +b.year
        : 0,
    pages: num(b.pages, 1, 9999),
    countries: [
      ...new Set(
        (Array.isArray(b.countries) ? b.countries : []).filter(
          (c) => typeof c === 'string' && Object.hasOwn(C, c),
        ),
      ),
    ].slice(0, 12),
    color: Object.hasOwn(COL, b.color) ? b.color : Object.keys(COL)[h % 10],
    motif: Object.hasOwn(MOT, b.motif) ? b.motif : Object.keys(MOT)[h % 8],
    cover: typeof b.cover === 'string' && /^c[\w-]{4,40}$/.test(b.cover) ? b.cover : '',
    status: Object.hasOwn(ST, b.status) ? b.status : 'want',
    finished: b.status === 'finished' && isDate(b.finished) ? b.finished : '',
    rating: num(b.rating, 0, 5),
    notes: {
      thoughts: str(nt.thoughts, 40000),
      lines: str(nt.lines, 40000),
      place: str(nt.place, 40000),
    },
    stickers: (Array.isArray(b.stickers) ? b.stickers : [])
      .filter((s) => s && STK.includes(s.k))
      .slice(0, 24)
      .map((s) => ({
        k: s.k,
        x: Math.min(90, Math.max(0, +s.x || 0)),
        y: Math.min(92, Math.max(0, +s.y || 0)),
      })),
    updated: num(b.updated, 0, 9e15),
  };
}
const pick = (v, list, d) => (list.includes(v) ? v : d);
function normSet(s) {
  s = s && typeof s === 'object' ? s : {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    theme: pick(s.theme, ['day', 'night', 'clock'], 'clock'),
    motion: pick(s.motion, ['full', 'gentle', 'off'], calm ? 'off' : 'full'),
    size: pick(s.size, ['normal', 'large'], 'normal'),
    letter: pick(s.letter, ['hand', 'plain'], 'hand'),
    reader: str(s.reader, 60),
    arrange: pick(s.arrange, ['region', 'colour', 'title', 'year', 'status'], 'region'),
    route: s.route !== false,
    sample: s.sample === true,
    lastExport: isDate(s.lastExport) ? s.lastExport : '',
  };
}
let canStore = true,
  db,
  bootMsg = '';
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    canStore = false;
  }
  if (raw) {
    try {
      const j = JSON.parse(raw);
      if (!Array.isArray(j.books)) throw 0;
      const ids = new Set();
      return {
        books: j.books.map(norm).filter((b) => b && !ids.has(b.id) && ids.add(b.id)),
        settings: normSet(j.settings),
      };
    } catch {
      try {
        localStorage.setItem(KEY + ':damaged', raw);
      } catch {}
      bootMsg =
        'Your saved library could not be read, so the example shelf is showing. The damaged copy was kept in this browser.';
    }
  }
  return { books: samples(), settings: normSet({ sample: true }) };
}
function save() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ app: 'reading-atlas', version: 1, books: db.books, settings: db.settings }),
    );
    canStore = true;
  } catch {
    canStore = false;
  }
  foot();
  return canStore;
}
db = load();
const book = (id) => db.books.find((b) => b.id === id);
const ui = {
  view: 'shelf',
  book: null,
  country: null,
  tab: 'thoughts',
  q: '',
  idea: 0,
  open: null,
};
function touch(b, o) {
  Object.assign(b, o);
  b.updated = Date.now();
  return save();
}
