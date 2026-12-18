/* ---------- routing and events ---------- */
function go(v) {
  flush();
  if (location.hash === '#' + v) route();
  else {
    location.hash = v;
    route();
  }
}
let shown = '';
function route() {
  flush();
  const v = location.hash.slice(1);
  if (v === 'main') return main.focus();
  ui.view = ['shelf', 'map', 'journal', 'passport'].includes(v) ? v : 'shelf';
  if (shown === ui.view) return;
  const first = !shown;
  shown = ui.view;
  if (ui.view !== 'map') cancelAnimationFrame(mAnim);
  hideTip();
  render();
  document.title =
    { shelf: 'Shelf', map: 'Map', journal: 'Journal', passport: 'Passport' }[ui.view] +
    ' | Reading Atlas';
  if (!first) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}
addEventListener('hashchange', route);
const acts = {
  theme() {
    db.settings.theme = dark() ? 'day' : 'night';
    save();
    applySet();
  },
  settings,
  add: (e) => editBook(null, e.dataset.code),
  edit: (e) => editBook(e.dataset.id),
  open: (e) => openBook(e.dataset.id, e),
  photo(e) {
    editBook(e.dataset.id);
    $('#cph').scrollIntoView({ block: 'center' });
    $('#cph button').focus({ preventScroll: true });
  },
  pickphoto() {
    const f = $('#cfile');
    f.value = '';
    f.click();
  },
  nophoto() {
    form.photo = null;
    form.cover = '';
    photoBox();
    $('#cph button').focus();
  },
  close: () => dlg.close(),
  closestamp: () => sdlg.close(),
  seepass() {
    sdlg.close();
    dlg.close();
    go('passport');
  },
  journal(e) {
    ui.book = e.dataset.id;
    ui.tab = 'thoughts';
    back = null;
    dlg.close();
    if (ui.view === 'journal') render();
    else go('journal');
    $('#note')?.focus({ preventScroll: true });
  },
  country(e) {
    if (moved > 6 && e.closest('#map')) return;
    const c = e.dataset.code;
    if (dlg.open) {
      back = null;
      dlg.close();
    }
    goCountry(c);
  },
  region(e) {
    const r = e.dataset.id;
    if (ui.view !== 'map') {
      ui.country = null;
      go('map');
    }
    toRegion(r);
    $$('.chips .btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === r));
  },
  zoom(e) {
    fly(view.x, view.y, Math.max(minK(), Math.min(9, view.k * e.dataset.d)));
  },
  route() {
    db.settings.route = !db.settings.route;
    save();
    const b = $('[data-fk=route]');
    b.textContent = (db.settings.route ? 'Hide' : 'Show') + ' my reading route';
    b.setAttribute('aria-pressed', db.settings.route);
    place();
  },
  idea() {
    ui.idea++;
    keep(say);
  },
  tab(e) {
    flush();
    ui.tab = e.dataset.id;
    keep(() => vJournal());
    $('#t-' + ui.tab).focus();
  },
  turn(e) {
    flush();
    const L = db.books.slice().sort(byTitle),
      i = L.findIndex((b) => b.id === ui.book);
    ui.book = L[(i + +e.dataset.d + L.length) % L.length].id;
    keep(() => vJournal(full()));
  },
  savenote() {
    status(flush());
  },
  stick(e) {
    const b = book(ui.book);
    if (b.stickers.length >= 24) return toast('This page is full. Peel a sticker off first.');
    const i = b.stickers.length;
    b.stickers.push({ k: e.dataset.id, x: 50 + (i % 4) * 9, y: 40 + (i % 5) * 9 });
    touch(b, {});
    stickers();
    if (full())
      $(`.stk[data-i="${i}"]`).animate(
        [
          { scale: 1.7, opacity: 0 },
          { scale: 1, opacity: 1 },
        ],
        { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' },
      );
  },
  peel(e) {
    const b = book(ui.book);
    b.stickers.splice(+e.dataset.i, 1);
    touch(b, {});
    stickers();
    e.hidden = true;
    $('.tray button').focus();
  },
  rate(e) {
    const b = book(ui.open),
      v = +e.dataset.d;
    touch(b, { rating: b.rating === v ? 0 : v });
    detail();
    if (ui.view === 'journal') render();
  },
  remove(e) {
    const b = book(e.dataset.id),
      u = snap();
    db.books = db.books.filter((x) => x !== b);
    save();
    dlg.close();
    render();
    toast(`${b.title} removed`, u);
  },
  addc: () => addC(),
  rmc(e) {
    form.countries = form.countries.filter((c) => c !== e.dataset.code);
    chos();
    $('#f-c').focus();
  },
  keep() {
    db.settings.sample = false;
    save();
    render();
  },
  clear() {
    flush();
    const u = snap();
    db.books = [];
    db.settings.sample = false;
    ui.book = ui.country = null;
    save();
    dlg.close();
    render();
    toast('Shelf emptied', u);
  },
  export: exportAll,
  csv: exportCsv,
  readbook: exportReadingBook,
  install,
  async keepask() {
    toast(
      (await askKeep())
        ? 'This browser will keep your library'
        : 'This browser did not agree. Keep exporting backups.',
    );
  },
  import() {
    const f = $('#file');
    f.value = '';
    f.click();
  },
  merge,
  async replace() {
    const src = inc;
    if (!src) return;
    inc = null;
    const u = snap(),
      okp = await takeCovers(src.covers);
    db = { books: src.books, settings: src.settings };
    db.settings.sample = false;
    ui.book = ui.country = null;
    save();
    dlg.close();
    applySet();
    render();
    toast(
      `Shelf replaced with ${n(db.books.length, 'book')}${okp ? '' : '. Photos could not be stored'}`,
      u,
    );
  },
  undo() {
    const u = undo;
    undo = null;
    $('#toast').hidePopover?.();
    u?.();
  },
};
document.addEventListener('click', (e) => {
  const p = e.target.closest('.ct[data-code]');
  if (p) {
    if (moved <= 6) goCountry(p.dataset.code);
    return;
  }
  const a = e.target.closest('[data-act]');
  if (a) {
    hideTip();
    acts[a.dataset.act](a);
    return;
  }
  if ((e.target === dlg || e.target === sdlg) && !$('#bf')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      e.target.close();
  }
});
dlg.addEventListener('close', () => {
  if (dlg.open) return;
  const o = ui.open;
  ui.open = null;
  dlg.innerHTML = '';
  const k = back;
  back = null;
  if (o) render();
  if (k) $(`[data-fk="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'f-t') $('#f-e').hidden = true;
  else if (t.id === 'czoom') {
    form.photo.z = +t.value;
    nudge(0, 0);
    matchSpine();
  } else if (t.id === 'q') {
    ui.q = t.value;
    dim();
  } else if (t.id === 'note') {
    dirty = { id: ui.book, tab: ui.tab, text: t.value };
    clearTimeout(saveT);
    $('#saved').textContent = 'Writing…';
    saveT = setTimeout(() => status(flush()), 600);
  } else if (t.id === 'reader') {
    db.settings.reader = t.value.slice(0, 60);
    save();
    mrz();
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'arr') {
    db.settings.arrange = t.value;
    save();
    shelfRows(true);
  } else if (t.id === 'jsel') {
    flush();
    ui.book = t.value;
    keep(() => vJournal(full()));
  } else if (t.name === 'st') setStatus(t.value);
  else if (t.id === 'fin') {
    const b = book(ui.open);
    if (isDate(t.value) && t.value <= today()) {
      touch(b, { finished: t.value });
      render();
    } else {
      t.value = b.finished;
      toast('Choose a date up to today');
    }
  } else if (t.dataset.set) {
    db.settings[t.dataset.set] = t.value;
    save();
    applySet();
    if (ui.view === 'shelf') shelfRows();
    else if (ui.view === 'map') sizeMap();
  } else if (t.name === 'fco') form.picked = true;
  else if (t.id === 'cfile' && t.files[0]) {
    takePhoto(t.files[0]);
    t.value = '';
  } else if (t.id === 'file' && t.files[0]) {
    importFile(t.files[0]);
    t.value = '';
  }
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'bf') {
    e.preventDefault();
    submitBook();
  }
});
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (t.id === 'f-c' && e.key === 'Enter') {
    e.preventDefault();
    addC();
  }
  if (t.id === 'crop') {
    const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[
      e.key
    ];
    if (d) {
      e.preventDefault();
      nudge(...d);
    }
  }
  if (t.classList?.contains('mk') && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    moved = 0;
    goCountry(t.dataset.code);
  }
  if (t.role === 'tab' || t.getAttribute?.('role') === 'tab') {
    const k = Object.keys(TABS),
      i = k.indexOf(ui.tab),
      d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) {
      e.preventDefault();
      acts.tab({ dataset: { id: k[(i + d + 3) % 3] } });
    }
  }
  if (t.classList?.contains('stk')) {
    const b = book(ui.book),
      i = +t.dataset.i,
      s = b.stickers[i],
      d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (d) {
      e.preventDefault();
      s.x = Math.max(0, Math.min(88, s.x + d[0]));
      s.y = Math.max(0, Math.min(90, s.y + d[1]));
      touch(b, {});
      t.style.left = s.x + '%';
      t.style.top = s.y + '%';
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      b.stickers.splice(i, 1);
      touch(b, {});
      stickers(Math.min(i, b.stickers.length - 1));
    }
  }
});
const selStk = (e) => {
  $$('.stk.on').forEach((x) => x.classList.remove('on'));
  const p = $('#peel');
  if (!p) return;
  p.hidden = !e;
  if (e) {
    e.classList.add('on');
    const k = STK.find((x) => e.innerHTML.includes('s-' + x));
    p.textContent = `Peel off the ${k}`;
    p.dataset.i = e.dataset.i;
  }
};
document.addEventListener('click', (e) => {
  const s = e.target.closest('.stk');
  if (s) selStk(s);
  else if (!e.target.closest('#peel')) selStk(null);
});
/* tooltip */
const tip = $('#tip');
function hideTip() {
  tip.hidden = true;
}
function tipFor(e) {
  const s = e.target.closest?.('.spine'),
    c = e.target.closest?.('.ct[data-code]');
  if (!s && !c) return hideTip();
  if (s) {
    const b = book(s.dataset.id);
    tip.innerHTML = `${coverUrl(b) ? `<img src="${esc(coverUrl(b))}" alt="">` : ''}<div><strong>${esc(b.title)}</strong><span>${esc(b.author)}</span><span>${ST[b.status]}${b.countries.length ? ', set in ' + esc(places(b)) : ''}</span></div>`;
  } else tip.innerHTML = `<strong>${esc(name(c.dataset.code))}</strong>`;
  tip.hidden = false;
  const r = s
      ? s.getBoundingClientRect()
      : { left: e.clientX || 0, width: 0, top: e.clientY || 0, bottom: (e.clientY || 0) + 16 },
    w = tip.offsetWidth,
    h = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  const y = r.top - h - (s ? 26 : 12);
  tip.style.top = (y < 6 ? r.bottom + 10 : y) + 'px';
}
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'mouse' && !pts.size) tipFor(e);
});
document.addEventListener('focusin', (e) => {
  if (e.target.matches?.('.spine:focus-visible')) tipFor(e);
  else hideTip();
});
addEventListener('scroll', hideTip, { passive: true });
let rT = 0;
addEventListener('resize', () => {
  clearTimeout(rT);
  rT = setTimeout(() => {
    motes();
    if (ui.view === 'map') sizeMap();
    const r = $('#rows');
    if (r && r.clientWidth !== lastW) shelfRows();
  }, 120);
});
/* another tab changed the library */
addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue) return;
  const d = dirty;
  db = load();
  applySet();
  if (d) {
    dirty = d;
    return;
  }
  const ok = () => !dlg.open && document.activeElement?.id !== 'note';
  if (ok()) render();
  if (db.books.some((b) => b.cover && !covers.has(b.cover)))
    loadCovers().then(() => {
      if (ok()) render();
    });
});
$('#clist').innerHTML = Object.keys(C)
  .map(name)
  .sort((a, b) => a.localeCompare(b))
  .map((x) => `<option value="${esc(x)}">`)
  .join('');
applySet();
foot();
route();
if (bootMsg) toast(bootMsg);
loadCovers(!bootMsg).then(() => {
  if (!covers.size) return;
  if (ui.open) detail();
  if (!dlg.open && document.activeElement?.id !== 'note') render();
});
document.fonts?.ready.then(() => {
  if (ui.view === 'shelf') keep(() => shelfRows());
});
