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
  if (!old) askKeep();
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
 <div class="setrow" id="keep">${keepHtml()}</div>
 <div class="setrow"><span class="lb">Backup</span><p>Your library lives only in this browser. A backup file holds every book, note, sticker, cover photo and setting, and Import backup brings it all back.</p><div class="acts" style="margin-top:12px"><button class="btn main" data-act="export">Export backup</button><button class="btn" data-act="import">Import backup</button></div></div>
 <div class="setrow"><span class="lb">Export to read</span><p>Copies you can open without this app. They can't be imported back, so keep making backups too.</p><div class="acts" style="margin-top:12px"><button class="btn" data-act="csv">Download spreadsheet</button><button class="btn" data-act="readbook">Download reading book</button></div><p>The spreadsheet opens in Excel or Google Sheets. The reading book is a page with your covers and notes that you can print or save as a PDF.</p></div>
 <div class="setrow"><button class="btn plain" data-act="clear">Empty my shelf</button></div>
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
  );
  download(d, 'application/json', `reading-atlas-${today()}.json`);
  db.settings.lastExport = today();
  save();
  refreshKeep();
  if (ui.view === 'shelf') say();
  toast('Backup exported to your downloads');
}
function download(text, type, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* oldest finished first, then reading, then still to read */
const ORDER = ['finished', 'reading', 'want'];
const historyOrder = () =>
  db.books
    .slice()
    .sort(
      (a, b) =>
        ORDER.indexOf(a.status) - ORDER.indexOf(b.status) ||
        (a.finished || '9').localeCompare(b.finished || '9') ||
        byTitle(a, b),
    );
function exportCsv() {
  flush();
  // A leading = + - @ would make a spreadsheet run the cell as a formula.
  const cell = (v) => {
    v = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
    return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  const rows = [
    [
      'Title',
      'Author',
      'Year written',
      'Pages',
      'Progress',
      'Finished on',
      'Rating out of 5',
      'Set in',
      'Regions',
      'Thoughts',
      'Lines to keep',
      'Sense of place',
    ],
    ...historyOrder().map((b) => [
      b.title,
      b.author,
      b.year || '',
      b.pages || '',
      ST[b.status],
      b.finished,
      b.rating || '',
      b.countries.map(name).join('; '),
      [...new Set(b.countries.map(region))].join('; '),
      b.notes.thoughts,
      b.notes.lines,
      b.notes.place,
    ]),
  ];
  download(
    '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n'),
    'text/csv',
    `reading-atlas-${today()}.csv`,
  );
  toast('Spreadsheet saved to your downloads');
}
function exportReadingBook() {
  flush();
  const s = stamped(atlas()),
    who = db.settings.reader.trim(),
    head = who ? `${who}'s reading history` : 'My reading history',
    para = (t) =>
      t
        .trim()
        .split(/\n\s*\n/)
        .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
        .join(''),
    entry = (b) => {
      const c = COL[b.color],
        u = coverUrl(b),
        meta = [
          b.countries.length && 'Set in ' + esc(places(b)),
          b.finished && 'Finished ' + fdate(b.finished),
          b.rating && `${b.rating} of 5 strawberries`,
        ].filter(Boolean),
        notes = Object.entries(TABS)
          .filter(([k]) => b.notes[k].trim())
          .map(([k, v]) => `<h4>${v[0]}</h4>${para(b.notes[k])}`)
          .join('');
      return `<article>${u ? `<img src="${esc(u)}" alt="Cover of ${esc(b.title)}">` : `<div class="cv" style="background:${c[0]};color:${c[1]}">${esc(b.title)}</div>`}<div><h3>${esc(b.title)}</h3><p class="by">${esc(b.author)}${b.author && b.year ? ', ' : ''}${b.year || ''}</p>${meta.length ? `<p class="meta">${meta.join('. ')}</p>` : ''}${notes}</div></article>`;
    };
  const fin = historyOrder().filter((b) => b.status === 'finished'),
    yr = (b) => (b.finished ? b.finished.slice(0, 4) : ''),
    groups = [...new Set(fin.map(yr))].map((y) => [
      y ? `Finished in ${y}` : 'Finished, date not recorded',
      fin.filter((b) => yr(b) === y),
    ]);
  groups.push(['Reading now', db.books.filter((b) => b.status === 'reading').sort(byTitle)]);
  groups.push(['Still to read', db.books.filter((b) => b.status === 'want').sort(byTitle)]);
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(head)}</title>
<style>
body{margin:0;background:#FFF8F1;color:#3f3153;font:17px/1.6 Georgia,serif}main{max-width:760px;margin:auto;padding:48px 24px}
h1{font-weight:400;font-size:2.4em;line-height:1.1;margin:0}h2{font-weight:400;font-size:1.6em;margin:48px 0 8px;border-bottom:1px solid #e9dbe6;padding-bottom:6px}
h3{font-weight:400;font-size:1.35em;margin:0;line-height:1.2}h4{margin:14px 0 0;font-size:1em}p{margin:6px 0}.by,.meta,.sub,dt{color:#6a5a78}
article{display:grid;grid-template-columns:110px 1fr;gap:22px;padding:22px 0;border-bottom:1px dashed #e9dbe6;break-inside:avoid}
article img,.cv{width:110px;aspect-ratio:.68;object-fit:cover;border-radius:2px 6px 6px 2px;box-shadow:2px 4px 10px rgba(74,59,95,.25)}
.cv{display:grid;place-items:center;text-align:center;padding:10px;box-sizing:border-box;font-size:.85em;line-height:1.2}
dl{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;margin:20px 0}dd{margin:0}
button{font:inherit;border:0;background:#4A3B5F;color:#FFF8F1;border-radius:20px;padding:8px 18px;margin-top:18px;cursor:pointer}
@media print{button{display:none}main{padding:0}body{background:none}}@page{margin:18mm}
</style></head><body><main>
<h1>${esc(head)}</h1>
<p class="sub">From Reading Atlas, ${fdate(today())}</p>
<button onclick="print()">Print or save as PDF</button>
<dl><dt>Books finished</dt><dd>${fin.length}</dd><dt>Countries stamped</dt><dd>${s.length}</dd><dt>Pages travelled</dt><dd>${fin.reduce((a, b) => a + b.pages, 0).toLocaleString()}</dd></dl>
${s.length ? `<h2>Passport stamps</h2><ul>${s.map((r) => `<li>${esc(name(r.code))}${r.date ? ', ' + fdate(r.date) : ''}, with ${esc(r.first.title)}</li>`).join('')}</ul>` : ''}
${groups
  .filter((g) => g[1].length)
  .map(([h, l]) => `<h2>${esc(h)}</h2>${l.map(entry).join('')}`)
  .join('\n')}
</main></body></html>`;
  download(html, 'text/html', `reading-history-${today()}.html`);
  toast('Reading book saved to your downloads');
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
