/* ---------- dialogs ---------- */
const dlg = $('#dlg'),
  sdlg = $('#stampdlg');
const closeB = `<button class="round close" data-act="close" aria-label="Close">${ic('i-x')}</button>`;
function show(html, label) {
  dlg.innerHTML = closeB + html;
  dlg.setAttribute('aria-label', label);
  if (!dlg.open) {
    dlg.showModal();
  }
  dlg.scrollTop = 0;
}
let back = null;
function openBook(id, from) {
  const b = book(id);
  if (!b) return;
  if (!dlg.open) back = document.activeElement?.dataset?.fk;
  ui.open = id;
  dlg.classList.toggle('opening', full() && !!from);
  detail();
}
function detail() {
  const b = book(ui.open);
  if (!b) return dlg.close();
  const nt = b.notes.thoughts || b.notes.place || b.notes.lines;
  const draw = () =>
    show(
      `<div class="dbook"><div class="sidec"><div>${cover(b)}<button class="btn plain" data-act="photo" data-id="${b.id}" data-fk="photo">${coverUrl(b) ? 'Change cover photo' : 'Add cover photo'}</button></div></div><div class="dinfo"><h2>${esc(b.title)}</h2><p class="by">${esc(b.author)}${b.author && b.year ? ', ' : ''}${b.year || ''}</p>
 <div class="fld"><span class="lb" id="sl">Progress</span><div class="seg" role="radiogroup" aria-labelledby="sl">${Object.entries(
   ST,
 )
   .map(
     ([k, v]) =>
       `<label><input type="radio" name="st" value="${k}" data-fk="st-${k}" ${b.status === k ? 'checked' : ''}><span>${v}</span></label>`,
   )
   .join('')}</div></div>
 ${b.status === 'finished' ? `<div class="two"><div class="fld"><label class="lb" for="fin">Finished on</label><input type="date" id="fin" data-fk="fin" value="${b.finished}" max="${today()}"></div><div class="fld"><span class="lb">Rating</span><div class="rate">${[1, 2, 3, 4, 5].map((i) => `<button data-act="rate" data-d="${i}" data-fk="r${i}" aria-label="${n(i, 'strawberry', 'strawberries')}" aria-pressed="${b.rating >= i}" class="${i <= b.rating ? 'on' : ''}"><svg viewBox="0 0 24 24"><use href="#i-berry"/></svg></button>`).join('')}</div></div></div>` : ''}
 <div class="fld"><span class="lb">Set in</span>${b.countries.length ? `<div class="tags" style="margin-top:6px">${b.countries.map((c) => `<button class="tag" data-act="country" data-code="${c}" aria-label="Show ${esc(name(c))} on the map">${esc(name(c))}</button>`).join('')}</div>` : 'No country yet, so it is not on the map. Add one with Edit book.'}</div>
 ${nt ? `<div class="fld"><span class="lb">From your journal</span><p class="excerpt">${esc(nt.length > 170 ? nt.slice(0, 170).trim() + '…' : nt)}</p></div>` : ''}
 <div class="acts"><button class="btn main" data-act="journal" data-id="${b.id}">${ic('i-journal')}${nt ? 'Open journal' : 'Write in journal'}</button><button class="btn" data-act="edit" data-id="${b.id}">Edit book</button><button class="btn plain" data-act="remove" data-id="${b.id}">Remove</button></div></div></div>`,
      b.title,
    );
  keep(draw);
}
let form = null;
function editBook(id, code) {
  if (!dlg.open) back = document.activeElement?.dataset?.fk;
  dlg.classList.remove('opening');
  const b = id ? book(id) : null;
  form = {
    id,
    countries: b ? b.countries.slice() : code ? [code] : [],
    cover: b && coverUrl(b) ? b.cover : '',
    photo: null,
    busy: false,
  };
  ui.open = null;
  const col = b ? b.color : Object.keys(COL)[db.books.length % 10],
    mo = b ? b.motif : Object.keys(MOT)[db.books.length % 8];
  show(
    `<form class="pad" id="bf" novalidate><h2>${b ? 'Edit book' : 'Add a book'}</h2><div class="grid2">
 <div class="full"><label class="lb" for="f-t">Title</label><input type="text" id="f-t" maxlength="200" value="${esc(b?.title)}" aria-describedby="f-e"><p class="err" id="f-e" hidden>Give the book a title.</p></div>
 <div class="full"><label class="lb" for="f-a">Author</label><input type="text" id="f-a" maxlength="160" value="${esc(b?.author)}"></div>
 <div class="full"><label class="lb" for="f-c">Where is it set?</label><div class="adder"><input type="text" id="f-c" list="clist" placeholder="Type a country" autocomplete="off" aria-describedby="f-ce"><button type="button" class="btn" data-act="addc">Add</button></div><p class="err" id="f-ce" role="status" hidden></p><div class="chos" id="chos"></div></div>
 <div class="full"><span class="lb" id="fs">Progress</span><div class="seg" role="radiogroup" aria-labelledby="fs">${Object.entries(
   ST,
 )
   .map(
     ([k, v]) =>
       `<label><input type="radio" name="fst" value="${k}" ${(b ? b.status : 'want') === k ? 'checked' : ''}><span>${v}</span></label>`,
   )
   .join('')}</div></div>
 <div><label class="lb" for="f-y">Year written</label><input type="number" id="f-y" min="-2200" max="2200" value="${b?.year || ''}"></div><div><label class="lb" for="f-p">Pages</label><input type="number" id="f-p" min="1" max="9999" value="${b?.pages || ''}"></div>
 <div class="full"><span class="lb" id="cpl">Cover photo</span><div class="cph" id="cph" role="group" aria-labelledby="cpl"></div><p class="err" id="cpe" role="status" hidden></p></div>
 <div class="full"><span class="lb">Spine colour</span><div class="sw">${Object.entries(COL)
   .map(
     ([k, v]) =>
       `<label title="${v[2]}"><input type="radio" name="fco" value="${k}" aria-label="${v[2]}" ${k === col ? 'checked' : ''}><span style="background:${v[0]}"></span></label>`,
   )
   .join('')}</div></div>
 <div class="full"><span class="lb">Spine picture</span><div class="sw">${Object.entries(MOT)
   .map(
     ([k, v]) =>
       `<label title="${v}"><input type="radio" name="fmo" value="${k}" aria-label="${v}" ${k === mo ? 'checked' : ''}><span>${use('m-' + k)}</span></label>`,
   )
   .join('')}</div></div></div>
 <div class="acts"><button class="btn main">${b ? 'Save changes' : 'Add to shelf'}</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`,
    b ? 'Edit book' : 'Add a book',
  );
  chos();
  photoBox();
  $('#f-t').focus();
}
/* cover photo part of the form */
function photoBox() {
  const e = $('#cph');
  if (!e) return;
  const p = form.photo;
  if (p)
    e.innerHTML = `<canvas id="crop" width="${CW / 1.5}" height="${Math.round(CH / 1.5)}" tabindex="0" role="img" aria-label="Cover preview. Drag the photo, or use the arrow keys, to move it"></canvas><div><p>Drag the photo to line it up.</p><label class="lb" for="czoom">Zoom</label><input type="range" id="czoom" min="1" max="4" step="0.02" value="${p.z}"><p id="cnote" role="status"></p><div class="acts"><button type="button" class="btn" data-act="pickphoto">Choose another</button><button type="button" class="btn plain" data-act="nophoto">Remove photo</button></div></div>`;
  else if (form.cover)
    e.innerHTML = `<img src="${esc(covers.get(form.cover))}" alt="Current cover photo"><div><div class="acts"><button type="button" class="btn" data-act="pickphoto">Choose another</button><button type="button" class="btn plain" data-act="nophoto">Remove photo</button></div></div>`;
  else
    e.innerHTML = `<button type="button" class="drop" data-act="pickphoto">${ic('i-photo')}<span><strong>Upload a cover photo</strong><br>Choose, drop or paste a picture. Without one, the colour and picture below make the cover.</span></button>`;
  if (p) drawCrop(p, $('#crop'));
}
/* a new book follows its photo until the reader picks a spine colour */
function matchSpine() {
  if (form.id || form.picked || !form.photo) return;
  const k = nearestColour(form.photo),
    note = `Spine colour matched to the photo: ${COL[k][2].toLowerCase()}. You can change it below.`;
  $(`[name=fco][value=${k}]`).checked = true;
  if ($('#cnote').textContent !== note) $('#cnote').textContent = note;
}
async function takePhoto(f) {
  const own = form,
    er = $('#cpe');
  if (!own || !$('#bf')) return;
  er.hidden = true;
  let p;
  try {
    p = await readPhoto(f);
  } catch (x) {
    if (form !== own || !$('#bf')) return;
    er.textContent =
      x.message === 'size'
        ? 'That photo is larger than 40 MB. Choose a smaller one.'
        : 'That file could not be opened as a photo. Try a JPG, PNG or WebP.';
    er.hidden = false;
    return;
  }
  if (form !== own || !$('#bf')) return;
  own.photo = p;
  photoBox();
  matchSpine();
  $('#crop').focus({ preventScroll: true });
}
function nudge(dx, dy) {
  const p = form.photo,
    c = $('#crop'),
    b = cropBox(p, c.width, c.height),
    mv = (v, d, r) => (Math.abs(r) < 1 ? v : Math.max(0, Math.min(1, v + d / r)));
  p.x = mv(p.x, dx, c.width - b.w);
  p.y = mv(p.y, dy, c.height - b.h);
  drawCrop(p, c);
}
let cd = null;
document.addEventListener('pointerdown', (e) => {
  if (e.target.id !== 'crop') return;
  cd = [e.clientX, e.clientY];
  e.target.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (!cd || !$('#crop')) return;
  const c = $('#crop'),
    k = c.width / c.clientWidth;
  nudge((e.clientX - cd[0]) * k, (e.clientY - cd[1]) * k);
  cd = [e.clientX, e.clientY];
});
for (const t of ['pointerup', 'pointercancel'])
  document.addEventListener(t, () => {
    if (cd && $('#crop')) matchSpine();
    cd = null;
  });
document.addEventListener('dragover', (e) => {
  if ($('#bf') && [...e.dataTransfer.types].includes('Files')) {
    e.preventDefault();
    $('#cph').classList.add('over');
  }
});
document.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) $('#cph')?.classList.remove('over');
});
document.addEventListener('drop', (e) => {
  if (!$('#bf') || !e.dataTransfer.files.length) return;
  e.preventDefault();
  $('#cph').classList.remove('over');
  takePhoto(e.dataTransfer.files[0]);
});
document.addEventListener('paste', (e) => {
  const f = $('#bf') && [...e.clipboardData.files].find((x) => x.type.startsWith('image/'));
  if (f) {
    e.preventDefault();
    takePhoto(f);
  }
});
const chos = () => {
  $('#chos').innerHTML = form.countries
    .map(
      (c) =>
        `<button type="button" data-act="rmc" data-code="${c}" aria-label="Remove ${esc(name(c))}">${esc(name(c))}${ic('i-x')}</button>`,
    )
    .join('');
};
const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const ALIAS = {
  uk: 'GBR',
  england: 'GBR',
  scotland: 'GBR',
  wales: 'GBR',
  britain: 'GBR',
  'great britain': 'GBR',
  'northern ireland': 'GBR',
  usa: 'USA',
  us: 'USA',
  america: 'USA',
  turkey: 'TUR',
  turkiye: 'TUR',
  czechia: 'CZE',
  'czech republic': 'CZE',
  holland: 'NLD',
  burma: 'MMR',
  congo: 'COD',
  'ivory coast': 'CIV',
  korea: 'KOR',
};
const findC = (s) => {
  s = fold(s);
  return s
    ? ALIAS[s] ||
        Object.keys(C).find((c) => fold(name(c)) === s) ||
        ((a) => (a.length === 1 ? a[0] : null))(
          Object.keys(C).filter((c) => fold(name(c)).startsWith(s)),
        )
    : null;
};
function addC(quiet) {
  const i = $('#f-c'),
    e = $('#f-ce');
  e.hidden = true;
  if (!i.value.trim()) return true;
  const c = findC(i.value);
  if (!c) {
    e.textContent = `“${i.value.trim()}” is not in the country list. Pick a name from the suggestions.`;
    e.hidden = false;
    i.focus();
    return false;
  }
  if (!form.countries.includes(c)) form.countries.push(c);
  i.value = '';
  chos();
  if (!quiet) i.focus();
  return true;
}
async function submitBook() {
  if (form.busy) return;
  const t = $('#f-t').value.trim();
  $('#f-e').hidden = !!t;
  if (!t) {
    $('#f-t').focus();
    return;
  }
  if (!addC(true)) return;
  const own = form;
  let cv = own.cover,
    stored = true;
  if (own.photo) {
    own.busy = true;
    cv = 'c' + uid();
    stored = await putCovers({ [cv]: bake(own.photo) });
    own.busy = false;
    if (form !== own || !$('#bf')) return;
  }
  const r = (k) => $(`[name=${k}]:checked`).value,
    st = r('fst'),
    before = new Set(stamped(atlas()).map((x) => x.code)),
    old = form.id ? book(form.id) : null;
  const b = norm({
    ...(old || { id: uid() }),
    title: t,
    author: $('#f-a').value,
    year: $('#f-y').value,
    pages: $('#f-p').value,
    countries: form.countries,
    color: r('fco'),
    motif: r('fmo'),
    cover: cv,
    status: st,
    finished: st === 'finished' ? old?.finished || today() : '',
  });
  b.updated = Date.now();
  if (old) db.books[db.books.indexOf(old)] = b;
  else {
    db.books.push(b);
  }
  save();
  ui.book = b.id;
  const nw = old ? null : 'sp' + b.id;
  dlg.close();
  render();
  if (nw) $(`[data-fk="${nw}"]`)?.focus();
  const won = celebrate(before, b);
  if (!stored)
    toast('This browser could not store the photo. It will be gone when you close the page.');
  else if (!won) toast(old ? 'Changes saved' : `${b.title} is on your shelf`);
}
function celebrate(before, b) {
  const s = stamped(atlas()).filter((r) => !before.has(r.code));
  if (!s.length || !b) return false;
  sdlg.innerHTML = `<div class="card"><div class="row2">${s
    .slice(0, 3)
    .map(
      (r) => `<div class="stamp" style="${s.length > 1 ? 'width:150px' : ''}">${stampSvg(r)}</div>`,
    )
    .join(
      '',
    )}</div><h2>${s.length > 1 ? 'New stamps' : 'New stamp'}: ${esc(s.map((r) => name(r.code)).join(' and '))}</h2><p>Earned with ${esc(b.title)}.</p><div class="acts"><button class="btn main" data-act="seepass">See my passport</button><button class="btn" data-act="closestamp">Carry on</button></div></div>`;
  sdlg.setAttribute('aria-label', 'New passport stamp');
  sdlg.showModal();
  return true;
}
function setStatus(v) {
  const b = book(ui.open),
    before = new Set(stamped(atlas()).map((r) => r.code));
  touch(b, { status: v, finished: v === 'finished' ? b.finished || today() : '' });
  detail();
  render();
  if (v === 'finished') celebrate(before, b);
}
const radio = (nm, o, cur) =>
  `<div class="seg" role="radiogroup" aria-label="${nm}">${Object.entries(o)
    .map(
      ([k, v]) =>
        `<label><input type="radio" name="set-${nm}" data-set="${nm}" value="${k}" ${cur === k ? 'checked' : ''}><span>${v}</span></label>`,
    )
    .join('')}</div>`;
function settings() {
  if (!dlg.open) back = document.activeElement?.dataset?.fk;
  ui.open = null;
  dlg.classList.remove('opening');
  const s = db.settings;
  show(
    `<div class="pad"><h2>Settings</h2><div class="setrow"><span class="lb">Light</span>${radio('theme', { day: 'Day', night: 'Night', clock: 'Follow the clock' }, s.theme)}<p>Following the clock turns the lights down from 7 in the evening to 6 in the morning.</p></div>
 <div class="setrow"><span class="lb">Animation</span>${radio('motion', { full: 'Full', gentle: 'Gentle', off: 'Off' }, s.motion)}<p>Gentle keeps slow candlelight and a few drifting motes. Off keeps everything still.</p></div>
 <div class="setrow two"><div><span class="lb">Text size</span>${radio('size', { normal: 'Normal', large: 'Large' }, s.size)}</div><div><span class="lb">Journal lettering</span>${radio('letter', { hand: 'Handwritten', plain: 'Plain' }, s.letter)}</div></div>
 <div class="setrow"><span class="lb">Backup</span><p>Your library lives only in this browser. A backup file holds every book, note, sticker, cover photo and setting.</p><div class="acts" style="margin-top:12px"><button class="btn main" data-act="export">Export backup</button><button class="btn" data-act="import">Import backup</button><button class="btn plain" data-act="clear">Empty my shelf</button></div></div>
 <div class="setrow"><p>Map outlines come from Natural Earth and are simplified. Very small countries appear as pins only.</p></div></div>`,
    'Settings',
  );
}
let tT = 0,
  undo = null;
function toast(t, u) {
  const e = $('#toast');
  clearTimeout(tT);
  undo = u || null;
  e.innerHTML = `<span>${esc(t)}</span>${u ? '<button data-act="undo">Undo</button>' : ''}`;
  if (e.showPopover) {
    if (e.matches(':popover-open')) e.hidePopover();
    e.showPopover();
  }
  tT = setTimeout(
    () => {
      e.hidePopover?.();
      undo = null;
    },
    u ? 9000 : 3600,
  );
}
const snap = () => {
  const c = JSON.stringify(db);
  return () => {
    db = JSON.parse(c);
    save();
    applySet();
    render();
  };
};
function exportAll() {
  flush();
  const ph = {};
  for (const b of db.books) if (coverUrl(b)) ph[b.cover] = coverUrl(b);
  const d = JSON.stringify(
      {
        app: 'reading-atlas',
        version: 2,
        exported: new Date().toISOString(),
        books: db.books,
        settings: db.settings,
        covers: ph,
      },
      null,
      1,
    ),
    a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([d], { type: 'application/json' }));
  a.download = `reading-atlas-${today()}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Backup exported to your downloads');
}
let inc = null;
async function importFile(f) {
  let j;
  try {
    if (f.size > 250e6) throw 0;
    j = JSON.parse(await f.text());
    if (!Array.isArray(j.books)) throw 0;
  } catch {
    return show(
      `<div class="pad"><h2>That file is not a backup</h2><p>${esc(f.name)} could not be read as a Reading Atlas backup. Choose a .json file that you exported from Settings. Your shelf has not changed.</p><div class="acts"><button class="btn main" data-act="import">Choose another file</button></div></div>`,
      'Import problem',
    );
  }
  const ids = new Set(),
    bs = j.books.map(norm).filter((b) => b && !ids.has(b.id) && ids.add(b.id)),
    bad = j.books.length - bs.length,
    jc = j.covers && typeof j.covers === 'object' ? j.covers : {},
    ph = {};
  for (const b of bs) {
    const u = b.cover && Object.hasOwn(jc, b.cover) ? jc[b.cover] : '';
    if (typeof u === 'string' && u.length < 3e6 && COVER_OK.test(u)) ph[b.cover] = u;
    else if (!covers.has(b.cover)) b.cover = '';
  }
  inc = { books: bs, settings: normSet(j.settings), covers: ph };
  show(
    `<div class="pad"><h2>Import ${n(bs.length, 'book')}</h2><p>${n(bs.filter(hasNotes).length, 'has', 'have')} journal notes and ${n(Object.keys(ph).length, 'has', 'have')} a cover photo.${bad ? ` ${n(bad, 'entry', 'entries')} could not be read and will be skipped.` : ''}</p><p>Adding keeps your current shelf. Where the same book is in both, the most recently edited copy stays. Replacing swaps your shelf and settings for the backup.</p><div class="acts"><button class="btn main" data-act="merge">Add to my shelf</button><button class="btn" data-act="replace">Replace my shelf</button></div></div>`,
    'Import backup',
  );
}
/* keep photos this browser already has, add the rest */
async function takeCovers(from) {
  const o = {};
  for (const k in from) if (!covers.has(k)) o[k] = from[k];
  return !Object.keys(o).length || putCovers(o);
}
async function merge() {
  const src = inc;
  if (!src) return;
  inc = null;
  const u = snap(),
    okp = await takeCovers(src.covers);
  const k = (b) => fold(b.title) + '|' + fold(b.author);
  let add = 0,
    upd = 0;
  for (const b of src.books) {
    const i = db.books.findIndex((x) => (x.id === b.id && k(x) === k(b)) || k(x) === k(b));
    if (i < 0) {
      if (book(b.id)) b.id = uid();
      db.books.push(b);
      add++;
    } else if (b.updated > db.books[i].updated) {
      db.books[i] = { ...b, id: db.books[i].id };
      upd++;
    }
  }
  db.settings.sample = false;
  save();
  dlg.close();
  render();
  toast(`${n(add, 'book')} added, ${upd} updated${okp ? '' : '. Photos could not be stored'}`, u);
}
