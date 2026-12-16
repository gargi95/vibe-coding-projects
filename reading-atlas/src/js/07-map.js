/* ---------- map ---------- */
const view = { x: 500, y: 245, k: 1 };
let mw = 0,
  mh = 0,
  mAnim = 0;
function vMap() {
  const m = atlas(),
    k = Object.keys(m).length,
    s = stamped(m);
  main.innerHTML = `<div class="head"><div><h1>Where your books have taken you</h1><p class="sub">${k ? `Pick any country to see its books or add one. Countries are where a story is set, not where its author is from.` : 'Pick any country to add the first book set there.'}</p></div></div>
 <div class="mapwrap"><div><div class="chart"><svg id="map" role="group" aria-label="World map of your books"><g id="mg"><path class="grat" d="${D.grat}"/><g id="cts">${D.shapes.map(([c, d]) => `<path class="ct${m[c] ? ' ' + m[c].state : ''}" ${c ? `data-code="${c}"` : ''} d="${d}"/>`).join('')}</g><path class="route" id="route"/></g><g id="mks"></g></svg>
 <div class="zoom"><button class="round" data-act="zoom" data-d="1.600" aria-label="Zoom in">${ic('i-plus')}</button><button class="round" data-act="zoom" data-d="0.625" aria-label="Zoom out">${ic('i-minus')}</button></div></div>
 <div class="chips" role="group" aria-label="Move the map"><button class="btn" data-act="region" data-id="World">World</button>${REG.map((r) => `<button class="btn" data-act="region" data-id="${r}">${r}</button>`).join('')}</div>
 <div class="key"><span><i style="background:var(--done)"></i>Finished a book here</span><span><i style="background:var(--now)"></i>Reading now</span><span><i style="background:var(--want)"></i>On your list</span>${s.length > 1 ? `<button class="btn plain" data-act="route" aria-pressed="${db.settings.route}" data-fk="route">${db.settings.route ? 'Hide' : 'Show'} my reading route</button>` : ''}</div></div>
 <aside class="label" id="label" aria-live="polite"></aside></div>`;
  label();
  sizeMap();
}
function sizeMap() {
  const e = $('#map');
  if (!e) return;
  mw = e.clientWidth;
  mh = e.clientHeight;
  place();
}
const base = () => Math.max(mw / 1000, mh / 500);
const minK = () => Math.min(1, mw / 1000 / base());
function place() {
  const s = base() * view.k,
    hw = mw / 2 / s,
    hh = mh / 2 / s;
  view.x = hw >= 500 ? 500 : Math.max(hw, Math.min(1000 - hw, view.x));
  view.y = hh >= 250 ? 250 : Math.max(hh, Math.min(500 - hh, view.y));
  const tx = mw / 2 - view.x * s,
    ty = mh / 2 - view.y * s;
  $('#mg').setAttribute('transform', `translate(${tx} ${ty}) scale(${s})`);
  const m = atlas(),
    L = Object.values(m).map((r) => ({ r, x: C[r.code][3] * s + tx, y: C[r.code][4] * s + ty })),
    md = mw < 520 ? 21 : 26;
  for (let it = 0; it < 30; it++)
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i],
          b = L[j],
          dx = b.x - a.x || 0.1,
          dy = b.y - a.y || 0.1,
          d = Math.hypot(dx, dy);
        if (d < md) {
          const q = (md - d) / 2 / d;
          a.x -= dx * q;
          a.y -= dy * q;
          b.x += dx * q;
          b.y += dy * q;
        }
      }
  const g = $('#mks'),
    rad = mw < 520 ? 9.5 : 11;
  if (g.childElementCount !== L.length)
    g.innerHTML = L.map(
      ({ r }) =>
        `<g class="mk ${r.state}" role="button" tabindex="0" data-act="country" data-code="${r.code}" data-fk="mk${r.code}" aria-label="${esc(name(r.code))}, ${n(r.all.length, 'book')}"><circle r="22" style="fill:transparent;stroke:none"/>${r.state === 'done' ? `<circle class="halo twk" r="${rad + 6}" style="animation-delay:-${(hash(r.code) % 36) / 10}s"/>` : ''}<circle class="c" r="${rad}"/><text dy="4">${r.all.length}</text></g>`,
    ).join('');
  [...g.children].forEach((e, i) => {
    e.setAttribute('transform', `translate(${L[i].x.toFixed(1)} ${L[i].y.toFixed(1)})`);
    e.classList.toggle('sel', L[i].r.code === ui.country);
  });
  $$('.ct').forEach((e) =>
    e.classList.toggle('sel', !!ui.country && e.dataset.code === ui.country),
  );
  const rt = stamped(m).filter((r) => r.date);
  let d = '';
  if (db.settings.route)
    for (let i = 1; i < rt.length; i++) {
      const a = C[rt[i - 1].code],
        b = C[rt[i].code],
        dx = b[3] - a[3],
        dy = b[4] - a[4],
        l = Math.hypot(dx, dy);
      d += `M${a[3]} ${a[4]}Q${(a[3] + b[3]) / 2 + dy * 0.12} ${(a[4] + b[4]) / 2 - Math.abs(dx) * 0.17 - l * 0.05} ${b[3]} ${b[4]}`;
    }
  $('#route').setAttribute('d', d);
}
function fly(x, y, k) {
  cancelAnimationFrame(mAnim);
  if (!moving()) {
    Object.assign(view, { x, y, k });
    return place();
  }
  const a = { ...view },
    t0 = performance.now(),
    T = full() ? 750 : 450;
  const f = (t) => {
    if (!$('#map')) return;
    const p = Math.min(1, Math.max(0, (t - t0) / T)),
      e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    view.x = a.x + (x - a.x) * e;
    view.y = a.y + (y - a.y) * e;
    view.k = a.k * (k / a.k) ** e;
    place();
    if (p < 1) mAnim = requestAnimationFrame(f);
  };
  mAnim = requestAnimationFrame(f);
}
const toRegion = (r) => {
  const v = D.V[r];
  v ? fly(v[0], v[1], v[2]) : fly(500, 245, minK());
};
function bl(a) {
  return `<ul class="blist">${a.map((b) => `<li><button data-act="open" data-id="${b.id}" data-fk="bl${b.id}">${mini(b)}<span><strong>${esc(b.title)}</strong><small>${esc(b.author)}${b.author ? ', ' : ''}${ST[b.status].toLowerCase()}</small></span></button></li>`).join('')}</ul>`;
}
function label() {
  const e = $('#label');
  if (!e) return;
  const m = atlas(),
    c = ui.country;
  if (c) {
    const r = m[c];
    e.innerHTML = `<h2 tabindex="-1" id="lh">${esc(name(c))}</h2><p class="sub">${C[c][1] ? esc(C[c][1]) + ', ' : ''}${region(c)}${r && r.state === 'done' ? `. Stamped ${r.date ? fdate(r.date) : ''}` : ''}</p>${r ? bl(r.all) : '<p style="margin:16px 0">No books from here yet. Finish one set here and you earn its stamp.</p>'}<button class="btn main" data-act="add" data-code="${c}" data-fk="addc">${ic('i-plus')}Add a book set here</button><br><button class="btn plain" data-act="country" data-code="">See all my countries</button>`;
    return;
  }
  const g = REG.concat('Antarctica')
    .map((x) => [
      x,
      Object.values(m)
        .filter((r) => region(r.code) === x)
        .sort((a, b) => name(a.code).localeCompare(name(b.code))),
    ])
    .filter((x) => x[1].length);
  e.innerHTML = `<h2>${g.length ? 'Countries on your shelf' : 'No pins yet'}</h2>${g.length ? `<div class="scrolly">${g.map(([x, l]) => `<h3>${x}</h3><ul class="cl">${l.map((r) => `<li><button data-act="country" data-code="${r.code}" data-fk="cl${r.code}">${esc(name(r.code))}<span>${n(r.all.length, 'book')}</span></button></li>`).join('')}</ul>`).join('')}</div>` : '<p style="margin-top:10px">Choose a country on the map, or add a book from your shelf.</p>'}`;
}
function goCountry(c) {
  ui.country = c || null;
  if (ui.view !== 'map') {
    go('map');
  } else {
    label();
    place();
  }
  if (c) {
    const d = C[c];
    fly(d[3], d[4], Math.max(view.k, region(c) === 'Europe' ? 3.6 : 2.2));
    const l = $('#label');
    if (mw && innerWidth < 1060)
      l.scrollIntoView({ block: 'nearest', behavior: moving() ? 'smooth' : 'auto' });
  }
}
/* pan + pinch */
const pts = new Map();
let moved = 0,
  pin = 0;
document.addEventListener('pointerdown', (e) => {
  const s = e.target.closest('#map');
  if (!s) return;
  cancelAnimationFrame(mAnim);
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 1) moved = 0;
  pin = 0;
});
document.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId);
  if (!p) return;
  const s = base() * view.k;
  if (pts.size === 1) {
    view.x -= (e.clientX - p[0]) / s;
    view.y -= (e.clientY - p[1]) / s;
  }
  moved += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]);
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 2) {
    const [a, b] = [...pts.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pin) view.k = Math.max(minK(), Math.min(9, (view.k * d) / pin));
    pin = d;
  }
  if (moved > 6 && $('#map')) {
    $('#map').classList.add('drag');
    place();
  }
});
const up = (e) => {
  pts.delete(e.pointerId);
  pin = 0;
  $('#map')?.classList.remove('drag');
};
document.addEventListener('pointerup', up);
document.addEventListener('pointercancel', up);
document.addEventListener(
  'wheel',
  (e) => {
    if (!(e.ctrlKey || e.metaKey) || !e.target.closest?.('#map')) return;
    e.preventDefault();
    view.k = Math.max(minK(), Math.min(9, view.k * Math.exp(-e.deltaY * 0.006)));
    place();
  },
  { passive: false },
);
