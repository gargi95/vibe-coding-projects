/* ---------- derived ---------- */
function atlas() {
  const m = {};
  for (const b of db.books)
    for (const c of b.countries) {
      const r = m[c] || (m[c] = { code: c, finished: [], reading: [], want: [] });
      r[b.status].push(b);
    }
  for (const c in m) {
    const r = m[c];
    r.state = r.finished.length ? 'done' : r.reading.length ? 'now' : 'want';
    r.all = [...r.finished, ...r.reading, ...r.want];
    r.date =
      r.finished
        .map((b) => b.finished)
        .filter(Boolean)
        .sort()[0] || '';
    r.first = r.finished
      .slice()
      .sort((a, b) => (a.finished || '9').localeCompare(b.finished || '9'))[0];
  }
  return m;
}
const stamped = (m) =>
  Object.values(m)
    .filter((r) => r.state === 'done')
    .sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
const name = (c) => C[c][0],
  region = (c) => C[c][2];
const places = (b) => b.countries.map(name).join(', ');
const hasNotes = (b) => !!(b.notes.thoughts.trim() || b.notes.lines.trim() || b.notes.place.trim());
const byTitle = (a, b) =>
  a.title.replace(/^(The|A|An) /, '').localeCompare(b.title.replace(/^(The|A|An) /, ''));
function sorted() {
  const a = db.books.slice(),
    o = db.settings.arrange,
    ck = Object.keys(COL),
    so = ['reading', 'finished', 'want'];
  const key = {
    region: (b) => (b.countries[0] ? REG.indexOf(region(b.countries[0])) + 1 || 8 : 9),
    colour: (b) => ck.indexOf(b.color),
    title: () => 0,
    year: (b) => b.year || 9999,
    status: (b) => so.indexOf(b.status),
  }[o];
  return a.sort((x, y) => key(x) - key(y) || byTitle(x, y));
}
const full = () => db.settings.motion === 'full',
  moving = () => db.settings.motion !== 'off';
