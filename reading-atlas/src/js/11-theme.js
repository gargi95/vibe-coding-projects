/* ---------- theme, motion, motes ---------- */
const dark = () => {
  const t = db.settings.theme,
    h = new Date().getHours();
  return t === 'night' || (t === 'clock' && (h >= 19 || h < 6));
};
function applySet() {
  const s = db.settings,
    r = document.documentElement,
    d = dark();
  r.dataset.theme = d ? 'night' : 'day';
  r.dataset.motion = s.motion;
  r.dataset.size = s.size;
  r.dataset.letter = s.letter;
  const b = $('#themebtn');
  b.innerHTML = ic(d ? 'i-sun' : 'i-moon');
  b.setAttribute('aria-label', `Switch to ${d ? 'day' : 'night'}`);
  $('.win')?.setAttribute('aria-label', `Open the window: switch to ${d ? 'day' : 'night'}`);
  motes();
}
setInterval(() => {
  if (
    db.settings.theme === 'clock' &&
    (document.documentElement.dataset.theme === 'night') !== dark()
  )
    applySet();
}, 60000);
const cv = $('#motes'),
  cx = cv.getContext('2d');
let ps = [],
  raf = 0,
  lt = 0,
  typing = false;
function motes() {
  cancelAnimationFrame(raf);
  const d = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * d;
  cv.height = innerHeight * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  if (!moving() || document.hidden || typing) return;
  const k = full() ? (innerWidth < 800 ? 14 : 26) : 7,
    nt = dark();
  ps = Array.from({ length: k }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: nt ? 1.3 + Math.random() * 1.6 : 4 + Math.random() * 4,
    v: 0.12 + Math.random() * 0.25,
    p: Math.random() * 6.3,
    c: nt ? '#ffe3a0' : ['#EFA3C8', '#f3bfd6', '#C9B6E4'][(Math.random() * 3) | 0],
    nt,
  }));
  lt = 0;
  raf = requestAnimationFrame(tick);
}
function tick(t) {
  raf = requestAnimationFrame(tick);
  if (t - lt < 33) return;
  const dt = Math.min(3, (t - lt) / 33);
  lt = t;
  const W = innerWidth,
    H = innerHeight,
    g = full() ? 1 : 0.45;
  cx.clearRect(0, 0, W, H);
  for (const p of ps) {
    p.p += 0.02 * dt * g;
    p.x += Math.sin(p.p) * 0.45 * dt * g;
    p.y += (p.nt ? -p.v : p.v * 2.2) * dt * g;
    if (p.y > H + 12) p.y = -12;
    if (p.y < -12) p.y = H + 12;
    cx.save();
    cx.translate(p.x, p.y);
    if (p.nt) {
      const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(p.p * 2));
      cx.globalAlpha = a * 0.25;
      cx.fillStyle = p.c;
      cx.beginPath();
      cx.arc(0, 0, p.r * 4, 0, 7);
      cx.fill();
      cx.globalAlpha = a;
      cx.beginPath();
      cx.arc(0, 0, p.r, 0, 7);
      cx.fill();
    } else {
      cx.rotate(p.p);
      cx.globalAlpha = 0.6;
      cx.fillStyle = p.c;
      cx.beginPath();
      cx.ellipse(0, 0, p.r, p.r * 0.55 * Math.abs(Math.cos(p.p * 0.7)) + 0.8, 0, 0, 7);
      cx.fill();
    }
    cx.restore();
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
  motes();
});
addEventListener('pagehide', flush);
document.addEventListener('focusin', (e) => {
  const t = e.target.id === 'note';
  if (t !== typing) {
    typing = t;
    motes();
  }
});
document.addEventListener('focusout', () => {
  if (typing) {
    typing = false;
    motes();
  }
});
