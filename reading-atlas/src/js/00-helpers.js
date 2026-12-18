const D = window.ATLAS,
  C = D.C,
  KEY = 'reading-atlas:v1';
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const use = (id, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const ic = (id) => use(id, 'ic');
const n = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`;
const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const fdate = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  if (!s) return '';
  const [a, b, c] = s.split('-').map(Number);
  return new Date(a, b - 1, c).toLocaleDateString(undefined, o);
};
const hash = (s) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
const COL = {
  blush: ['#F6D6E6', '#4A3B5F', 'Blush'],
  straw: ['#EFA3C8', '#3d2a4a', 'Strawberry'],
  sage: ['#A8C3A0', '#2f3d30', 'Sage'],
  moss: ['#5c775b', '#FFF8F1', 'Moss'],
  lilac: ['#C9B6E4', '#3d3150', 'Lilac'],
  navy: ['#2C3550', '#F3DFB0', 'Moonlight navy'],
  plum: ['#4A3B5F', '#F6D6E6', 'Plum'],
  gold: ['#D8B36A', '#3f2d1c', 'Gold'],
  cream: ['#FFF8F1', '#6b4a38', 'Cream'],
  walnut: ['#7A5A46', '#FFF1DC', 'Walnut'],
};
const MOT = {
  moon: 'Moon',
  leaf: 'Leaf',
  wave: 'Sea',
  house: 'House',
  star: 'Star',
  mountain: 'Mountain',
  bird: 'Bird',
  flower: 'Flower',
};
const STK = [
  'strawberry',
  'moon',
  'star',
  'mushroom',
  'teacup',
  'flower',
  'leaf',
  'key',
  'heart',
  'bunny',
];
const ST = { want: 'To read', reading: 'Reading', finished: 'Finished' };
const REG = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'];
const TABS = {
  thoughts: [
    'Thoughts',
    'What stayed with you?',
    'What I thought, what I argued with, what I would tell a friend…',
  ],
  lines: [
    'Lines to keep',
    'Passages you want to find again.',
    'Copy a sentence here, with its page number…',
  ],
  place: [
    'Sense of place',
    'What did you learn about where it is set?',
    'Weather, food, streets, history, things to look up…',
  ],
};
/* a function, not a const, so the shelf can use it while the page is still starting */
function daysSince(d) {
  return d ? Math.floor((Date.now() - Date.parse(d)) / 864e5) : Infinity;
}
