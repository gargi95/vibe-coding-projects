/* ---------- installing and keeping the library ---------- */
/* Over http(s) the page can be installed and works offline through sw.js. A downloaded copy
   opened from disk skips all of this and works as before. */
const onWeb = /^https?:$/.test(location.protocol);
let installEvt = null,
  kept = null; // true: the browser agreed to keep our data, false: it may clear it, null: unknown
const standalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const appleTouch = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (onWeb) {
  for (const [rel, href] of [
    ['manifest', 'manifest.webmanifest'],
    ['apple-touch-icon', 'icons/apple-touch-icon.png'],
  ])
    document.head.append(Object.assign(document.createElement('link'), { rel, href }));
  if ('serviceWorker' in navigator)
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvt = e;
  refreshKeep();
});
addEventListener('appinstalled', () => {
  installEvt = null;
  toast('Reading Atlas is installed. Open it from its own icon from now on.');
  refreshKeep();
});
async function checkKept() {
  try {
    kept = navigator.storage?.persisted ? await navigator.storage.persisted() : null;
  } catch {
    kept = null;
  }
  refreshKeep();
}
/* Chrome and Edge decide without asking; Firefox asks the reader, so only call this after
   the reader has done something, such as adding a book or pressing the button. */
async function askKeep() {
  if (kept === true || !navigator.storage?.persist) return kept;
  try {
    kept = await navigator.storage.persist();
  } catch {
    kept = null;
  }
  refreshKeep();
  return kept;
}
async function install() {
  if (!installEvt) return;
  const e = installEvt;
  installEvt = null;
  await e.prompt();
  refreshKeep();
}
function keepHtml() {
  const s = db.settings,
    last = s.lastExport,
    k =
      kept === true
        ? '<p>This browser has agreed to keep your library, even when the device runs low on space.</p>'
        : kept === false
          ? '<p>This browser may clear your library if the device runs low on space or you stop visiting.</p><div class="acts" style="margin-top:10px"><button class="btn" data-act="keepask">Ask the browser to keep it</button></div>'
          : '<p>This browser does not say whether it will keep your library, so backups matter more here.</p>',
    i = standalone()
      ? '<p>You are using the installed app.</p>'
      : installEvt
        ? '<p>Install Reading Atlas to open it like an app, even without internet.</p><div class="acts" style="margin-top:10px"><button class="btn main" data-act="install">Install Reading Atlas</button></div>'
        : !onWeb
          ? '<p>To install it as an app, open the online version at <a href="https://gargi95.github.io/vibe-coding-projects/reading-atlas/reading-atlas.html">gargi95.github.io</a>.</p>'
          : appleTouch()
            ? '<p>To install it, tap Share, then Add to Home Screen. The installed app starts with its own empty shelf, so export a backup here first and import it there.</p>'
            : '<p>To install it, look for Install or Add to Home Screen in your browser menu.</p>';
  return `<span class="lb">Keep your library safe</span>${k}${i}<p>${last ? `Last backup: ${fdate(last)}${daysSince(last) > 30 ? '. Time for a new one.' : '.'}` : 'No backup yet. Export one below and keep it somewhere other than this device.'}</p>`;
}
function refreshKeep() {
  const e = $('#keep');
  if (e) e.innerHTML = keepHtml();
}
checkKept();
