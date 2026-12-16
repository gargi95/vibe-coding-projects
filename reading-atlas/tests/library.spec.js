const { test, expect } = require('@playwright/test');
const { KEY, open, go, saved, bookNamed, json } = require('./helpers');

test('the page makes no network requests', async ({ page }) => {
  const outside = [];
  page.on('request', (r) => /^(file|data|blob):/.test(r.url()) || outside.push(r.url()));
  const errors = await open(page);
  for (const room of ['map', 'journal', 'passport']) await go(page, room);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test('every title fits on its spine', async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.fonts.ready);
  const cut = await page
    .locator('.spine b')
    .evaluateAll((all) =>
      all.filter((e) => e.scrollHeight > e.clientHeight + 2).map((e) => e.textContent),
    );
  expect(cut).toEqual([]);
});

test('finishing a book stamps the passport and colours the map', async ({ page }) => {
  await open(page);
  await page.click('[data-id=s18]');
  await page.check('input[name=st][value=finished]', { force: true });
  await expect(page.locator('#stampdlg')).toContainText('New stamp: France');
  await page.click('[data-act=seepass]');
  await expect(page.locator('.stamps .stamp')).toHaveCount(17);
  await go(page, 'map');
  await expect(page.locator('.mk[data-code=FRA]')).toHaveClass(/done/);
});

test('adding a book checks the title and country, and treats text as text', async ({ page }) => {
  await open(page);
  await page.click('.ctl [data-act=add]');
  await page.click('#bf button.main');
  await expect(page.locator('#f-e')).toBeVisible();
  await page.fill('#f-t', '<img src=x onerror=alert(1)>');
  await page.fill('#f-c', 'Atlantis');
  await page.keyboard.press('Enter');
  await expect(page.locator('#f-ce')).toContainText('Atlantis');
  await page.fill('#f-c', 'singapore');
  await page.keyboard.press('Enter');
  await page.fill('#f-c', 'England');
  await page.click('#bf button.main');
  expect((await saved(page)).books.at(-1).countries).toEqual(['SGP', 'GBR']);
  await expect(page.locator('main img')).toHaveCount(0);
});

test('the map opens a country by keyboard, and dragging does not select', async ({ page }) => {
  await open(page, 'map');
  await page.focus('.mk[data-code=ITA]');
  await page.keyboard.press('Enter');
  await expect(page.locator('#lh')).toHaveText('Italy');
  await page.waitForTimeout(900);
  const b = await page.locator('#map').boundingBox();
  await page.mouse.move(b.x + 300, b.y + 200);
  await page.mouse.down();
  await page.mouse.move(b.x + 200, b.y + 240, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('#lh')).toHaveText('Italy');
  await page.click('[data-act=country][data-code=""]');
  await expect(page.locator('#label h2')).toHaveText('Countries on your shelf');
});

test('journal notes save when you leave, and each tab keeps its own text', async ({ page }) => {
  await open(page, 'journal');
  await page.selectOption('#jsel', 's02');
  await page.fill('#note', 'first');
  await page.click('#t-lines');
  await page.fill('#note', 'second');
  await go(page, 'shelf');
  const { notes } = await bookNamed(page, 'The Summer Book');
  expect([notes.thoughts, notes.lines]).toEqual(['first', 'second']);
});

test('stickers can be added, dragged and peeled off', async ({ page }) => {
  await open(page, 'journal');
  await page.selectOption('#jsel', 's02');
  await page.click('.tray [data-id=moon]');
  const s = page.locator('.stk').last();
  await page.waitForTimeout(400);
  const b = await s.boundingBox();
  await page.mouse.move(b.x + 29, b.y + 29);
  await page.mouse.down();
  await page.mouse.move(b.x + 120, b.y - 90, { steps: 5 });
  await page.mouse.up();
  expect((await bookNamed(page, 'The Summer Book')).stickers[1].x).toBeGreaterThan(60);
  await page.click('#peel');
  await expect(page.locator('.stk')).toHaveCount(1);
});

test('import skips broken entries and cleans the rest, and undo restores the shelf', async ({
  page,
}) => {
  await open(page);
  const bad = `{"books":[{"title":5},null,{"title":"Ok","id":"\\"><x","countries":["ZZZ","__proto__","FRA"],"color":"constructor"}]}`;
  await page.setInputFiles('#file', json(bad));
  await expect(page.locator('#dlg')).toContainText('2 entries');
  await page.click('[data-act=replace]');
  await expect.poll(async () => (await saved(page)).books.length).toBe(1);
  const [b] = (await saved(page)).books;
  expect(b.countries).toEqual(['FRA']);
  expect(b.id).not.toContain('<');
  await page.click('[data-act=undo]');
  expect((await saved(page)).books).toHaveLength(22);
  await page.setInputFiles('#file', json('hello'));
  await expect(page.locator('#dlg')).toContainText('not a backup');
});

test('a damaged library is kept aside instead of lost', async ({ page }) => {
  await open(page);
  await page.evaluate((k) => localStorage.setItem(k, '{oops'), KEY);
  await page.reload();
  await expect(page.locator('.spine')).toHaveCount(22);
  expect(await page.evaluate((k) => localStorage.getItem(k + ':damaged'), KEY)).toBe('{oops');
});

test('animation Off is still, and reduced motion starts that way', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('no room scrolls sideways on a phone', async ({ browser }) => {
  const page = await (
    await browser.newContext({ viewport: { width: 390, height: 844 } })
  ).newPage();
  await open(page);
  for (const room of ['shelf', 'map', 'journal', 'passport']) {
    await go(page, room);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
  }
});
