// Puts everything in src/, data/ and assets/ into one file: reading-atlas.html
// Needs only Node. Run with --check to confirm the committed file is up to date.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'reading-atlas.html');
const text = (file) =>
  fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n').trimEnd();

const font = (family, file, weight = 400) => {
  const data = fs.readFileSync(path.join(root, 'assets/fonts', file)).toString('base64');
  return `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
};
const fonts = [
  font('Fell', 'im-fell-english-latin-400-normal.woff2'),
  font('Alegreya Sans', 'alegreya-sans-latin-400-normal.woff2'),
  font('Alegreya Sans', 'alegreya-sans-latin-700-normal.woff2', 700),
  font('Gaegu', 'gaegu-latin-400-normal.woff2'),
].join('\n');

// The files share one scope and are joined in name order, so their number prefixes matter.
const script = fs
  .readdirSync(path.join(root, 'src/js'))
  .filter((name) => name.endsWith('.js'))
  .sort()
  .map((name) => text(`src/js/${name}`))
  .join('\n\n');
const data = text('data/atlas.json').replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<!-- Reading Atlas. Built by scripts/build.js, so edit the files in src/ and not this one.
     Code: MIT. Fonts: IM Fell English, Alegreya Sans and Gaegu, SIL Open Font License 1.1.
     Country names, capitals and regions: mledoze/countries, ODbL 1.0. Map shapes: Natural Earth. -->
<html lang="en" data-theme="day" data-motion="full">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Reading Atlas</title>
<meta name="theme-color" content="#4A3B5F">
<meta name="description" content="A cozy personal library with a bookshelf, map, journal and passport.">
<style>
${fonts}
${text('src/styles.css')}
</style>
</head>
<body>
${text('src/art.html')}
${text('src/body.html')}
<script>window.ATLAS=${data};</script>
<script>
(() => {
'use strict';
${script}
})();
</script>
</body>
</html>
`;

if (process.argv.includes('--check')) {
  const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== html) {
    console.error('reading-atlas.html is out of date. Run "npm run build" and commit the result.');
    process.exit(1);
  }
  console.log('reading-atlas.html is up to date.');
} else {
  fs.writeFileSync(out, html);
  console.log(`Built reading-atlas.html (${Math.round(html.length / 1024)} KB)`);
}
