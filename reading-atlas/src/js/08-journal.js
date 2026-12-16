/* ---------- journal ---------- */
let dirty = null,
  saveT = 0;
function flush() {
  clearTimeout(saveT);
  if (!dirty) return canStore;
  const b = book(dirty.id),
    d = dirty;
  dirty = null;
  return b ? touch(b, { notes: { ...b.notes, [d.tab]: d.text } }) : canStore;
}
function status(ok) {
  const e = $('#saved');
  if (e)
    e.textContent = ok
      ? `Saved on this device at ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
      : 'Not saved. Storage is blocked or full, so export a backup from Settings.';
}
function vJournal(flip) {
  const L = db.books.slice().sort(byTitle);
  if (!L.length) {
    main.innerHTML = `<div class="head"><div><h1>Journal</h1><p class="sub">Every book on your shelf gets its own scrapbook page.</p></div></div><div class="empty" style="margin:40px auto"><p>Add a book to open its first page.</p><button class="btn main" data-act="add">${ic('i-plus')}Add a book</button></div>`;
    return;
  }
  const b =
    book(ui.book) ||
    L.find((x) => x.status === 'reading' && hasNotes(x)) ||
    L.find((x) => x.status === 'reading') ||
    L[0];
  ui.book = b.id;
  const t = TABS[ui.tab];
  main.innerHTML = `<div class="head"><div><h1>Journal</h1></div><div class="jbar"><button class="round" data-act="turn" data-d="-1" data-fk="jp" aria-label="Previous book">${ic('i-prev')}</button><select id="jsel" aria-label="Choose a book" data-fk="jsel">${L.map((x) => `<option value="${x.id}" ${x === b ? 'selected' : ''}>${esc(x.title)}${hasNotes(x) ? '' : ' (blank)'}</option>`).join('')}</select><button class="round" data-act="turn" data-d="1" data-fk="jn" aria-label="Next book">${ic('i-next')}</button></div></div>
 <div class="spread ${flip ? 'flip' : ''}"><section class="page l" id="pl" aria-label="Scrapbook page"><div class="taped"><i class="tape a"></i><i class="tape b"></i>${cover(b)}</div>
 <div class="postit">${b.status === 'finished' ? `Finished ${b.finished ? fdate(b.finished) : ''}` : b.status === 'reading' ? 'Reading now' : 'Still to read'}${b.rating ? `<div class="berries">${berries(b.rating)}</div>` : ''}</div>
 <h2>${esc(b.title)}</h2><p class="by">${esc(b.author)}${b.author && b.year ? ', ' : ''}${b.year || ''}</p><div class="tags">${b.countries.map((c) => `<button class="tag" data-act="country" data-code="${c}" aria-label="Show ${esc(name(c))} on the map">${esc(name(c))}</button>`).join('')}</div><div class="acts"><button class="btn" data-act="open" data-id="${b.id}" data-fk="jopen">Book details</button></div>
 <svg class="pressed" viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-18 60 60)"><use href="#s-leaf" x="36" y="6" width="84" height="84"/><use href="#s-flower" x="14" y="28" width="74" height="74"/></g></svg><div id="stks">${b.stickers.map(stk).join('')}</div></section>
 <section class="page r" aria-label="Notes"><div class="jt" role="tablist" aria-label="Kind of note">${Object.entries(
   TABS,
 )
   .map(
     ([k, v]) =>
       `<button role="tab" id="t-${k}" aria-controls="note" aria-selected="${k === ui.tab}" tabindex="${k === ui.tab ? 0 : -1}" data-act="tab" data-id="${k}" data-fk="t${k}">${v[0]}</button>`,
   )
   .join('')}</div>
 <h3 id="nh">${t[0]}</h3><p class="hint">${t[1]}</p><textarea class="lined" id="note" maxlength="40000" aria-labelledby="nh" placeholder="${esc(t[2])}" spellcheck="true">${esc(b.notes[ui.tab])}</textarea>
 <div class="savebar"><button class="btn main" data-act="savenote">Save note</button><span id="saved" role="status">Notes save as you type.</span></div></section></div>
 <div class="tray"><p>Add a sticker, then drag it anywhere on the left page. Tap one to peel it off.</p>${STK.map((k) => `<button data-act="stick" data-id="${k}" aria-label="Add a ${k} sticker"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#s-${k}"/></svg></button>`).join('')}<button class="btn main" id="peel" data-act="peel" hidden></button></div>`;
}
const stk = (s, i) =>
  `<button class="stk" data-i="${i}" style="left:${s.x}%;top:${s.y}%;rotate:${((i * 37) % 24) - 12}deg" aria-label="${s.k} sticker. Arrow keys move it, Delete removes it"><svg viewBox="0 0 64 64"><use href="#s-${s.k}"/></svg></button>`;
function stickers(f) {
  const b = book(ui.book);
  $('#stks').innerHTML = b.stickers.map(stk).join('');
  if (f != null) $(`.stk[data-i="${f}"]`)?.focus();
}
let dr = null;
document.addEventListener('pointerdown', (e) => {
  const s = e.target.closest('.stk');
  if (!s) return;
  const r = s.getBoundingClientRect();
  dr = { s, i: +s.dataset.i, dx: e.clientX - r.left, dy: e.clientY - r.top };
  s.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (!dr) return;
  const p = $('#pl').getBoundingClientRect(),
    c = (v, m) => Math.max(0, Math.min(m, v));
  dr.x = c(((e.clientX - p.left - dr.dx) / p.width) * 100, 100 - 5800 / p.width);
  dr.y = c(((e.clientY - p.top - dr.dy) / p.height) * 100, 100 - 5800 / p.height);
  dr.s.style.left = dr.x + '%';
  dr.s.style.top = dr.y + '%';
});
const drop = () => {
  if (dr && dr.x != null) {
    const b = book(ui.book);
    Object.assign(b.stickers[dr.i], { x: +dr.x.toFixed(1), y: +dr.y.toFixed(1) });
    touch(b, {});
  }
  dr = null;
};
document.addEventListener('pointerup', drop);
document.addEventListener('pointercancel', drop);
