const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { open, saved } = require('./helpers');

const root = path.join(__dirname, '..');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};
let server, base;
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.afterAll(() => server.close());

test('online, the app can be installed and opens again without internet', async ({
  page,
  context,
}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/reading-atlas.html`);
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector('link[rel=manifest]').href;
    return (await fetch(href)).json();
  });
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) {
    const r = await page.request.get(`${base}/${icon.src}`);
    expect(r.ok()).toBe(true);
  }
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.click('.ctl [data-act=add]');
  await page.fill('#f-t', 'Read offline');
  await page.click('#bf button.main');
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.spine[aria-label^="Read offline"]')).toBeVisible();
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('a downloaded copy opened from disk does not try to install', async ({ page }) => {
  await open(page);
  expect(await page.locator('link[rel=manifest]').count()).toBe(0);
  expect(await page.evaluate(() => navigator.serviceWorker?.controller ?? null)).toBeNull();
  await page.click('[data-act=settings]');
  await expect(page.locator('#keep')).toContainText('open the online version');
});

test('settings show whether the library is protected and when it was last backed up', async ({
  page,
}) => {
  await open(page);
  await page.click('[data-act=settings]');
  await expect(page.locator('#keep')).toContainText('No backup yet');
  await Promise.all([page.waitForEvent('download'), page.click('[data-act=export]')]);
  await expect(page.locator('#keep')).toContainText('Last backup:');
  expect((await saved(page)).settings.lastExport).toMatch(/^\d{4}-\d\d-\d\d$/);
});

test('Clover reminds you to back up once the shelf is your own', async ({ page }) => {
  const errors = await open(page);
  await page.click('[data-act=keep]');
  await page.reload();
  await expect(page.locator('main h1')).toBeVisible();
  expect(errors).toEqual([]);
  await expect(page.locator('#say')).toContainText('backup');
  await page.click('#say [data-act=export]');
  await expect(page.locator('#say')).not.toContainText('backup');
});

test('the spreadsheet has every book and cannot run formulas', async ({ page }) => {
  await open(page);
  await page.click('.ctl [data-act=add]');
  await page.fill('#f-t', '=HYPERLINK("x")');
  await page.click('#bf button.main');
  await page.click('[data-act=settings]');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=csv]')]);
  expect(d.suggestedFilename()).toMatch(/\.csv$/);
  const text = fs.readFileSync(await d.path(), 'utf8');
  expect(text.charCodeAt(0)).toBe(0xfeff);
  const lines = text.slice(1).split('\r\n');
  expect(lines[0]).toContain('Title,Author');
  expect(text).toContain('"\'=HYPERLINK(""x"")"');
  expect(text).toContain('The Summer Book,Tove Jansson,1972');
  expect(text).toMatch(/"Four strangers[^"]*\n\nRead it/);
});

test('the reading book opens on its own with covers, notes and stamps', async ({
  page,
  browser,
}) => {
  await open(page);
  await page.fill('#q', '');
  await page.click('[data-act=settings]');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=readbook]')]);
  const other = await (await browser.newContext()).newPage();
  const requests = [];
  other.on('request', (r) => requests.push(r.url()));
  const copy = path.join(require('node:os').tmpdir(), d.suggestedFilename());
  fs.copyFileSync(await d.path(), copy);
  expect(d.suggestedFilename()).toMatch(/^reading-history-.*\.html$/);
  await other.goto('file://' + copy);
  await expect(other.locator('h1')).toHaveText('My reading history');
  await expect(other.locator('h2', { hasText: 'Finished in 2025' })).toBeVisible();
  await expect(other.locator('article')).toHaveCount(22);
  await expect(other.locator('body')).toContainText('Four strangers rent a castle');
  await expect(other.locator('li', { hasText: 'Finland' })).toBeVisible();
  expect(requests.filter((u) => !u.startsWith('file:'))).toEqual([]);
});
