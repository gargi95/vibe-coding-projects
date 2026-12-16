/* ---------- passport ---------- */
const STOPS = [1, 5, 10, 15, 25, 40, 60, 80];
function milestones(m) {
  const s = stamped(m),
    f = db.books.filter((b) => b.status === 'finished'),
    rg = new Set(s.map((r) => region(r.code)).filter((r) => REG.includes(r))),
    nt = db.books.filter(hasNotes).length,
    most = Math.max(0, ...s.map((r) => r.finished.length)),
    isl = s.filter((r) =>
      [
        'ISL',
        'IRL',
        'GBR',
        'JPN',
        'NZL',
        'CUB',
        'JAM',
        'LKA',
        'MDG',
        'PHL',
        'IDN',
        'CYP',
        'MLT',
        'HTI',
        'TTO',
        'BRB',
        'SGP',
        'MUS',
        'FJI',
        'WSM',
        'TWN',
      ].includes(r.code),
    ).length;
  return [
    ['First border', 'Finish a book set anywhere', s.length, 1, 'house'],
    ['Ten stamps', 'Collect stamps from ten countries', s.length, 10, 'star'],
    ['Half the compass', 'Finish books from three regions', rg.size, 3, 'mountain'],
    ['All six regions', 'Finish a book from every region', rg.size, 6, 'bird'],
    ['Old friend', 'Finish two books from one country', most, 2, 'flower'],
    ['Margin writer', 'Write in five journals', nt, 5, 'leaf'],
    ['Island hopper', 'Stamp three island countries', isl, 3, 'wave'],
    ['Moonlit library', 'Finish twenty-five books', f.length, 25, 'moon'],
  ];
}
function vPass() {
  const m = atlas(),
    s = stamped(m),
    now = Object.values(m).filter((r) => r.state === 'now'),
    f = db.books.filter((b) => b.status === 'finished'),
    next = STOPS.find((x) => x > s.length),
    i = STOPS.indexOf(next),
    pv = i > 0 ? STOPS[i - 1] : 0,
    pos = next ? ((i + (s.length - pv) / (next - pv)) / STOPS.length) * 100 : 100;
  const pg = f.reduce((a, b) => a + b.pages, 0),
    rd = db.settings.reader,
    mz = (x, l) => (x + '<'.repeat(l)).slice(0, l),
    ml = milestones(m);
  main.innerHTML = `<div class="head"><div><h1>Literary passport</h1><p class="sub">Finish a book and you earn a stamp for each country it is set in.</p></div></div>
 <div class="pass"><section class="leaf" aria-label="Reader details"><div class="idrow"><div class="ph"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#s-bunny"/></svg></div><label>Name of reader<input type="text" id="reader" maxlength="60" value="${esc(rd)}" placeholder="Your name" autocomplete="name"></label></div>
 <dl class="facts"><dt>Countries stamped</dt><dd>${s.length}</dd><dt>Books finished</dt><dd>${f.length}</dd><dt>Pages travelled</dt><dd>${pg.toLocaleString()}</dd><dt>First stamp</dt><dd>${s[0]?.date ? fdate(s[0].date) : 'Not yet'}</dd></dl>
 <h3>Regions</h3><ul class="regions">${REG.map((r) => {
   const k = s.filter((x) => region(x.code) === r).length;
   return `<li class="${k ? 'y' : ''}"><button data-act="region" data-id="${r}"><i></i>${r}<span>${k ? n(k, 'stamp') : 'Not yet'}</span></button></li>`;
 }).join('')}</ul>
 <div class="mrz" aria-hidden="true" id="mrz"></div></section>
 <section class="leaf s" aria-label="Stamps"><h2>Stamps</h2>${s.length ? `<div class="stamps">${s.map(stampBtn).join('')}</div>` : '<p style="margin-top:10px">These pages are blank. Mark a book as finished and its countries are stamped here.</p>'}${now.length ? `<h3>On your way to</h3><div class="transit">${now.map((r) => `<button data-act="open" data-id="${r.reading[0].id}" data-fk="tr${r.code}">${esc(name(r.code))}, with ${esc(r.reading[0].title)}</button>`).join('')}</div>` : ''}</section></div>
 <section class="trail"><h2>The long way round</h2><p>${next ? `${n(s.length, 'country', 'countries')} so far. ${next - s.length} more and you land at ${next}.` : `${s.length} countries. You have passed every stop on this route.`}</p><div class="rail"><div class="run" style="width:${pos}%"></div><div class="loon" style="left:${pos}%">${ball}</div><ol>${STOPS.map((x, j) => `<li class="${s.length >= x ? 'y' : ''}" style="left:${((j + 1) / STOPS.length) * 100}%"><i></i><span>${x}<span class="sr"> countries${s.length >= x ? ', reached' : ''}</span></span></li>`).join('')}</ol></div></section>
 <section class="seals"><h2>Wax seals</h2><ul class="sgrid">${ml
   .map(([t, d, v, g, mo], j) => {
     const y = v >= g,
       c = ['#EFA3C8', '#D8B36A', '#A8C3A0', '#C9B6E4'][j % 4];
     return `<li class="${y ? 'y' : ''}"><svg class="seal" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 4c8 0 10 5 17 7s12 5 14 12 6 10 5 18-5 10-8 16-7 12-14 14-9 5-16 5-10-5-17-7-11-7-13-14-5-10-4-17 5-9 8-15S19 12 25 9s8-5 15-5Z" ${y ? `fill="${c}"` : 'fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"'}/>${y ? '<circle cx="40" cy="40" r="25" fill="none" stroke="#3f3153" stroke-opacity=".3" stroke-width="2.500"/>' : ''}<use href="#m-${mo}" x="25" y="25" width="30" height="30" fill="${y ? '#3f3153' : 'currentColor'}" color="${y ? '#3f3153' : 'currentColor'}" opacity=".8"/></svg><div><strong>${t}</strong><span>${d}</span><span>${y ? 'Earned' : `${Math.min(v, g)} of ${g}`}</span></div></li>`;
   })
   .join('')}</ul></section>`;
  mrz();
}
function mrz() {
  const e = $('#mrz');
  if (!e) return;
  const c = (x) =>
      x
        .normalize('NFD')
        .replace(/[^A-Za-z ]/g, '')
        .toUpperCase()
        .trim()
        .replace(/ +/g, '<'),
    s = stamped(atlas()).length;
  e.innerHTML =
    esc(('P<ATLAS<<' + (c(db.settings.reader) || 'READER') + '<'.repeat(44)).slice(0, 44)) +
    '<br>' +
    esc(
      (
        'STAMPS<' +
        String(s).padStart(3, '0') +
        '<<BOOKS<' +
        String(db.books.length).padStart(3, '0') +
        '<'.repeat(44)
      ).slice(0, 44),
    );
}
