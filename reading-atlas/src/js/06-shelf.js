/* ---------- views ---------- */
const main = $('#main');
function foot() {
  $('#foot').textContent = canStore
    ? 'Everything stays in this browser on this device. Export a backup from Settings before you clear your browsing data.'
    : 'This browser is blocking storage, so changes will be lost when you close the page. Export a backup from Settings to keep them.';
}
const sampleBar = () =>
  db.settings.sample && db.books.length
    ? `<div class="sample"><p>These books and notes are examples, so you can look around.</p><button class="btn plain" data-act="keep">Keep them</button><button class="btn" data-act="clear">Start with an empty shelf</button></div>`
    : '';
function keep(fn) {
  const a = document.activeElement,
    k = a && a.dataset ? a.dataset.fk : null;
  fn();
  if (k && !document.contains(a)) {
    const e = $(`[data-fk="${CSS.escape(k)}"]`);
    e && e.focus({ preventScroll: true });
  }
}
function render() {
  keep(() => {
    document.body.dataset.view = ui.view;
    $$('.ribbons a').forEach((a) =>
      a.hash === '#' + ui.view
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current'),
    );
    ({ shelf: vShelf, map: vMap, journal: vJournal, passport: vPass })[ui.view]();
  });
}

function vShelf() {
  const m = atlas(),
    s = stamped(m).length,
    f = db.books.filter((b) => b.status === 'finished').length;
  main.innerHTML = `<div class="head"><div><h1>Your shelf</h1><p class="sub">${db.books.length ? `${n(db.books.length, 'book')}, ${f} finished, ${n(s, 'country', 'countries')} stamped in your passport.` : 'Add a book and say where it is set. The map, journal and passport fill in from there.'}</p></div>
 <div class="ctl"><input type="search" id="q" placeholder="Find a book or place" aria-label="Find a book, author or country" value="${esc(ui.q)}"><select id="arr" aria-label="Arrange the shelf" data-fk="arr">${Object.entries(
   {
     region: 'By region',
     colour: 'By colour',
     title: 'By title',
     year: 'By year written',
     status: 'By progress',
   },
 )
   .map(
     ([k, v]) =>
       `<option value="${k}" ${db.settings.arrange === k ? 'selected' : ''}>${v}</option>`,
   )
   .join(
     '',
   )}</select><button class="btn main" data-act="add" data-fk="add">${ic('i-plus')}Add a book</button></div></div>${sampleBar()}
 <div class="room"><div><section class="case" aria-label="Bookshelf"><div class="cornice"></div><svg class="lights" aria-hidden="true"></svg><div id="rows"></div><div class="plinth"></div></section>${db.books.length ? `<div class="legend"><span><i></i>Ribbon: reading now</span><span><i class="sl"></i>Paper slip: still to read</span></div>` : ''}</div>
 <aside class="nook"><button class="win" data-act="theme" data-fk="win" aria-label="Open the window: switch to ${dark() ? 'day' : 'night'}">${windowArt}</button><button class="bun" data-act="idea" data-fk="bun" aria-label="Ask Clover the rabbit for another idea">${bunny}</button><div class="say" id="say" aria-live="polite"></div></aside></div>`;
  shelfRows();
  say();
}
let lastW = 0;
function shelfRows(flip) {
  const box = $('#rows');
  if (!box) return;
  const W = (lastW = box.clientWidth),
    small = W < 520,
    inner = W - (small ? 14 : 30);
  const old =
    flip && moving()
      ? new Map($$('.spine').map((e) => [e.dataset.id, e.getBoundingClientRect()]))
      : null;
  const bs = sorted().map((b) => {
    const h = hash(b.title),
      L = b.title.length;
    let w = 26 + Math.min(26, (b.pages || 260) / 17);
    if (L > 21) w = Math.max(w, 42);
    if (L > 38) w = Math.max(w, 56);
    return { b, w: Math.round(w), h: 150 + (h % 5) * 9 + (L > 17 ? 8 : 0) };
  });
  const raw = bs.reduce((a, x) => a + x.w + 1, 0),
    fill = Math.min(1.28, Math.max(1, ((small ? 2 : 3) * inner * 0.68) / raw));
  if (!small) bs.forEach((x) => (x.w = Math.round(x.w * fill)));
  const tot = bs.reduce((a, x) => a + x.w + 1, 0),
    cap = inner - (small ? 66 : 120),
    need = Math.ceil(tot / cap),
    R = Math.max(small ? 2 : 3, need);
  const rows = [[]];
  let acc = 0,
    left = tot;
  for (const x of bs) {
    const tgt = Math.min(cap, left / (R - rows.length + 1) + 18);
    if (acc && acc + x.w > tgt && !(rows.length >= R && acc + x.w <= cap)) {
      left -= acc;
      rows.push([]);
      acc = 0;
    }
    rows.at(-1).push(x);
    acc += x.w + 1;
  }
  while (rows.length < R) rows.push([]);
  const seq = ['plant', 'candle', 'milk', 'globe', 'flowers', 'tea'];
  let di = 0;
  box.innerHTML = rows
    .map((r, i) => {
      let free = inner - r.reduce((a, x) => a + x.w + 1, 0);
      const ds = [];
      for (let k = 0; k < (small ? 2 : 3) && free > 70; k++) {
        for (let j = 0; j < 6; j++) {
          const d = seq[(di + j) % 6];
          if (deco[d][0] + 20 <= free && !(i === 0 && d === 'plant' && 0)) {
            ds.push(deco[d][1]);
            free -= deco[d][0] + 16;
            di += j + 1;
            break;
          }
        }
      }
      if (!db.books.length && i === 0) ds.length = 0;
      const bk = r.length ? `<div class="books" role="list">${r.map(spine).join('')}</div>` : '';
      const g = '<span class="gap"></span>';
      const inn =
        !db.books.length && i === 0
          ? `<div class="empty"><p>The shelf is ready. What did you read last?</p><button class="btn main" data-act="add">${ic('i-plus')}Add a book</button></div>`
          : i % 3 === 1
            ? (ds[0] || '') + bk + g + ds.slice(1).join('')
            : i % 3 === 2
              ? bk + g + ds.join(g)
              : bk + g + ds.join('');
      return `<div class="row">${inn}</div>`;
    })
    .join('');
  $$('.spine b').forEach((e) => {
    let f = parseFloat(e.style.fontSize),
      g = 0;
    const p = e.parentNode,
      H = p.clientHeight - 49,
      W = p.clientWidth - 6;
    while (
      f > 9.5 &&
      g++ < 20 &&
      (e.scrollHeight > H + 1 || e.scrollWidth > W + 1 || e.offsetWidth > W + 1)
    )
      e.style.fontSize = (f -= 0.5) + 'px';
  });
  lights();
  dim();
  if (old)
    $$('.spine').forEach((e, i) => {
      const a = old.get(e.dataset.id);
      if (!a) return;
      const b = e.getBoundingClientRect();
      e.animate(
        [
          { transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` },
          { transform: 'none' },
        ],
        {
          duration: full() ? 620 : 350,
          delay: full() ? i * 9 : 0,
          easing: 'cubic-bezier(.3,.9,.3,1)',
          fill: 'backwards',
        },
      );
    });
}
function spine({ b, w, h }) {
  const c = COL[b.color],
    L = b.title.length,
    two = w >= 42 && L > 17;
  const avail = h - 50;
  const f = Math.max(
    11,
    Math.min(17.5, avail / (two ? Math.ceil(L / 2) + 3.5 : L) / 0.46, w * (two ? 0.43 : 0.6)),
  );
  return `<span role="listitem" style="display:contents"><button class="spine" data-act="open" data-id="${b.id}" data-fk="sp${b.id}" style="width:${w}px;height:${h}px;--c:${c[0]};--t:${c[1]}" aria-label="${esc(b.title)}${b.author ? ' by ' + esc(b.author) : ''}. ${ST[b.status]}">${b.status === 'want' ? '<i class="slip"></i>' : ''}<b style="font-size:${f.toFixed(1)}px;${two ? '' : 'white-space:nowrap'}">${esc(b.title)}</b>${use('m-' + b.motif, 'mo')}${b.status === 'reading' ? '<i class="rib"></i>' : ''}</button></span>`;
}
function lights() {
  const s = $('.lights');
  if (!s) return;
  const W = s.clientWidth,
    k = Math.max(2, Math.round(W / 210)),
    st = W / k;
  let p = 'M0 0',
    b = '';
  const tint = ['#ffe9b8', '#F6C6DC', '#ffe9b8', '#d9c9f2'];
  for (let i = 0; i < k; i++) {
    p += `Q${st * (i + 0.5)} 58 ${st * (i + 1)} 0`;
    for (let j = 1; j < 6; j++) {
      const t = j / 6,
        x = st * (i + t),
        y = 2 * t * (1 - t) * 58;
      b += `<g class="twk" style="animation-delay:-${(i * 1.3 + j * 0.77) % 3.6}s"><circle class="g" cx="${x}" cy="${y + 7}" r="14"/><path d="M${x} ${y}v3"/><ellipse class="b" cx="${x}" cy="${y + 8}" rx="3.600" ry="5" style="fill:${tint[(i + j) % 4]}"/></g>`;
    }
  }
  s.innerHTML = `<path d="${p}"/>${b}`;
}
const match = (b, q) =>
  [b.title, b.author, places(b), ...b.countries.map(region)].join(' ').toLowerCase().includes(q);
function dim() {
  const q = ui.q.trim().toLowerCase();
  $$('.spine').forEach((e) => e.classList.toggle('dim', !!q && !match(book(e.dataset.id), q)));
}
function ideas() {
  const m = atlas(),
    o = [],
    r = db.books.filter((b) => b.status === 'reading'),
    w = db.books.filter((b) => b.status === 'want');
  if (db.books.length >= 3 && !db.settings.sample && daysSince(db.settings.lastExport) > 30)
    o.push({
      t: db.settings.lastExport
        ? `Your last backup was ${fdate(db.settings.lastExport)}. One file keeps every book, note and photo safe.`
        : 'You have not made a backup yet. One file keeps every book, note and photo safe.',
      a: ['export', '', 'Export backup'],
    });
  if (!db.books.length)
    return [
      {
        t: 'An empty shelf is my favourite kind. Start with the last book you loved.',
        a: ['add', '', 'Add a book'],
      },
    ];
  const no = REG.filter((x) => !stamped(m).some((s) => region(s.code) === x));
  for (let i = 0; i < Math.max(r.length, w.length); i++) {
    if (r[i])
      o.push({
        t: `Your ribbon is still in ${r[i].title}.${r[i].countries[0] ? ` Shall we go back to ${name(r[i].countries[0])} tonight?` : ''}`,
        a: ['journal', r[i].id, 'Write a note'],
      });
    if (w[i])
      o.push({
        t: w[i].countries.some((c) => !m[c].finished.length)
          ? `${w[i].title} would earn you a stamp for ${name(w[i].countries.find((c) => !m[c].finished.length))}.`
          : `${w[i].title} has been waiting for you.`,
        a: ['open', w[i].id, 'Take it down'],
      });
  }
  if (no.length)
    o.push({
      t: `You have not finished a book set in ${no[0]} yet. Want to look around?`,
      a: ['region', no[0], `See ${no[0]}`],
    });
  const q = db.books.find((b) => b.status === 'finished' && !hasNotes(b));
  if (q)
    o.push({
      t: `You finished ${q.title} but left its journal page blank. One line is enough.`,
      a: ['journal', q.id, 'Write a note'],
    });
  return o.length
    ? o
    : [
        {
          t: 'Every book here is read and remembered. Time for a new one.',
          a: ['add', '', 'Add a book'],
        },
      ];
}
function say() {
  const e = $('#say');
  if (!e) return;
  const o = ideas(),
    x = o[ui.idea % o.length];
  e.innerHTML = `<p>${esc(x.t)}</p><div class="acts"><button class="btn main" data-act="${x.a[0]}" data-id="${esc(x.a[1])}">${esc(x.a[2])}</button>${o.length > 1 ? '<button class="btn" data-act="idea" data-fk="idea">Another idea</button>' : ''}</div>`;
}
