// Rebuilds data/atlas.json: projected country shapes plus names, capitals and regions.
// Only needed when the map data changes. Run with: npm run build:data
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
(async () => {
  const topo = await import('topojson-client');
  const g = await import('d3-geo');
  const wc = require('world-countries');
  const w = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-110m.json')));
  const f = topo
    .feature(w, w.objects.countries)
    .features.filter((x) => x.properties.name !== 'Antarctica');
  const fr = f.find((x) => x.properties.name === 'France');
  const isG = (q) => q[0][0][0] < -40;
  const guf = fr.geometry.coordinates.filter(isG);
  fr.geometry.coordinates = fr.geometry.coordinates.filter((q) => !isG(q));
  f.push({
    type: 'Feature',
    id: '254',
    properties: { name: 'French Guiana' },
    geometry: { type: 'MultiPolygon', coordinates: guf },
  });
  const proj = g
    .geoNaturalEarth1()
    .rotate([-11, 0])
    .fitExtent(
      [
        [8, 8],
        [992, 470],
      ],
      { type: 'FeatureCollection', features: f },
    );
  const draw = g.geoPath(proj).digits(1);
  const byNum = {};
  wc.forEach((c) => (byNum[c.ccn3] = c));
  const kos = wc.find((c) => c.cca3 === 'UNK');
  const shapes = [],
    out = {};
  wc.forEach((c) => {
    const a =
      c.region === 'Americas'
        ? c.subregion === 'South America'
          ? 'South America'
          : 'North America'
        : c.region === 'Antarctic'
          ? 'Antarctica'
          : c.region;
    let p = proj([c.latlng[1], c.latlng[0]]);
    if (c.cca3 === 'ATA') p = [500, 488];
    out[c.cca3] = [c.name.common, c.capital[0] || '', a, +p[0].toFixed(1), +p[1].toFixed(1)];
  });
  f.forEach((x) => {
    let c = x.id
      ? byNum[String(x.id).padStart(3, '0')]
      : x.properties.name === 'Kosovo'
        ? kos
        : null;
    const d = draw(x);
    let best = x;
    if (x.geometry.type === 'MultiPolygon') {
      let m = -1;
      x.geometry.coordinates.forEach((q) => {
        const z = { type: 'Feature', geometry: { type: 'Polygon', coordinates: q } };
        const a = draw.area(z);
        if (a > m) {
          m = a;
          best = z;
        }
      });
    }
    const ce = draw.centroid(best);
    if (c) {
      out[c.cca3][3] = +ce[0].toFixed(1);
      out[c.cca3][4] = +ce[1].toFixed(1);
    }
    shapes.push([c ? c.cca3 : '', d]);
    if (!c) console.log('no code', x.properties.name);
  });
  const grat = draw(g.geoGraticule().step([30, 30])());
  const P = (a, b) => proj([a, b]).map((v) => +v.toFixed(0));
  const V = {
    Europe: [...P(14, 52), 4],
    Asia: [...P(92, 32), 2.1],
    Africa: [...P(18, 2), 2.2],
    'North America': [...P(-95, 45), 2],
    'South America': [...P(-60, -22), 2.1],
    Oceania: [...P(148, -25), 2.6],
  };
  fs.writeFileSync(
    path.join(root, 'data/atlas.json'),
    JSON.stringify({ C: out, shapes, grat, V }) + '\n',
  );
  console.log(
    `Wrote ${shapes.length} shapes and ${Object.keys(out).length} countries and territories`,
  );
})();
