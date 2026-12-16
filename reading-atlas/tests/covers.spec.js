const fs = require('node:fs');
const { test, expect } = require('@playwright/test');
const { open, go, saved, bookNamed, picture, json } = require('./helpers');

const addWithPhoto = async (page, title, photo) => {
  await page.click('.ctl [data-act=add]');
  await page.fill('#f-t', title);
  await page.setInputFiles('#cfile', photo || (await picture(page)));
  await expect(page.locator('#crop')).toBeVisible();
};
const submit = (page) => page.click('#bf button.main');
const storedCovers = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('reading-atlas', 1);
        r.onsuccess = () => {
          const q = r.result.transaction('covers').objectStore('covers').getAllKeys();
          q.onsuccess = () => {
            r.result.close();
            ok(q.result.length);
          };
        };
      }),
  );

test('an uploaded cover shows in details, journal and map, and survives a reload', async ({
  page,
}) => {
  const errors = await open(page);
  await addWithPhoto(page, 'My photo book');
  await page.fill('#f-c', 'Peru');
  await submit(page);
  await expect(page.locator('#dlg')).not.toBeVisible();
  expect((await bookNamed(page, 'My photo book')).cover).toMatch(/^c/);
  await page.reload();
  await page.click('.spine[aria-label^="My photo book"]');
  const img = page.locator('#dlg .cover img');
  await expect(img).toBeVisible();
  expect(await img.evaluate((i) => [i.naturalWidth, i.naturalHeight])).toEqual([480, 706]);
  await page.click('#dlg [data-act=journal]');
  await expect(page.locator('.taped .cover img')).toBeVisible();
  await page.click('.page [data-act=country]');
  await expect(page.locator('.blist .mini img')).toBeVisible();
  expect(errors).toEqual([]);
});

test('dragging and zooming change the crop that is saved', async ({ page }) => {
  await open(page);
  const pixel = () =>
    page
      .locator('#crop')
      .evaluate((c) => [...c.getContext('2d').getImageData(c.width / 2 - 40, 50, 1, 1).data]);
  await addWithPhoto(page, 'Cropped');
  expect((await pixel())[2]).toBe(0x50); // the dark left half
  const b = await page.locator('#crop').boundingBox();
  await page.mouse.move(b.x + 75, b.y + 100);
  await page.mouse.down();
  await page.mouse.move(b.x - 60, b.y + 100, { steps: 5 });
  await page.mouse.up();
  expect((await pixel())[0]).toBe(0xef); // the pink right half
  await page.focus('#czoom');
  await page.keyboard.press('End');
  expect(await page.inputValue('#czoom')).toBe('4');
});

test('a new book takes its spine colour from the photo', async ({ page }) => {
  await open(page);
  await addWithPhoto(page, 'Pink', await picture(page, { left: '#EFA3C8' }));
  await expect(page.locator('[name=fco]:checked')).toHaveValue('straw');
});

test('the spine follows the crop until the reader picks a colour', async ({ page }) => {
  await open(page);
  await addWithPhoto(page, 'Follows', await picture(page, { w: 900, h: 400 }));
  await page.focus('#crop');
  for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowRight');
  await page.fill('#czoom', '1.1');
  await expect(page.locator('[name=fco]:checked')).toHaveValue('navy');
  await page.check('[name=fco][value=gold]', { force: true });
  await page.fill('#czoom', '1.5');
  await expect(page.locator('[name=fco]:checked')).toHaveValue('gold');
});

test('editing keeps the spine colour, and removing the photo brings back the drawn cover', async ({
  page,
}) => {
  await open(page);
  const before =
    (await page.locator('.spine').first().getAttribute('data-id')) && 'The Enchanted April';
  await page.click(`.spine[aria-label^="${before}"]`);
  await page.click('[data-act=photo]');
  await page.setInputFiles('#cfile', await picture(page));
  await expect(page.locator('#crop')).toBeVisible();
  await submit(page);
  await expect(page.locator('#dlg')).not.toBeVisible();
  expect((await bookNamed(page, before)).color).toBe('lilac');
  await page.click(`.spine[aria-label^="${before}"]`);
  await page.click('[data-act=photo]');
  await page.click('[data-act=nophoto]');
  await submit(page);
  await expect(page.locator('#dlg')).not.toBeVisible();
  expect((await bookNamed(page, before)).cover).toBe('');
  expect(await storedCovers(page)).toBe(1);
  await page.reload();
  await expect.poll(() => storedCovers(page)).toBe(0); // unused photos are cleared on the next visit
});

test('a file that is not a photo is explained and changes nothing', async ({ page }) => {
  await open(page);
  await page.click('.ctl [data-act=add]');
  await page.setInputFiles('#cfile', {
    name: 'x.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from('nope'),
  });
  await expect(page.locator('#cpe')).toContainText('could not be opened');
  await expect(page.locator('#crop')).toHaveCount(0);
});

test('a photo can be dropped on the form', async ({ page }) => {
  await open(page);
  const p = await picture(page);
  await page.click('.ctl [data-act=add]');
  await page.evaluate((b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([bytes], 'a.png', { type: 'image/png' }));
    document
      .querySelector('#cph')
      .dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }));
  }, p.buffer.toString('base64'));
  await expect(page.locator('#crop')).toBeVisible();
});

test('undo after removing a book brings its photo back', async ({ page }) => {
  await open(page);
  await addWithPhoto(page, 'Keep me');
  await submit(page);
  await page.click('.spine[aria-label^="Keep me"]');
  await page.click('[data-act=remove]');
  await page.click('[data-act=undo]');
  await page.click('.spine[aria-label^="Keep me"]');
  await expect(page.locator('#dlg .cover img')).toBeVisible();
});

test('photos travel in a backup to another browser, and unsafe ones are dropped', async ({
  page,
  browser,
}) => {
  await open(page);
  await addWithPhoto(page, 'Traveller');
  await submit(page);
  await page.click('[data-act=settings]');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.click('[data-act=export]'),
  ]);
  const backup = JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
  expect(Object.keys(backup.covers)).toHaveLength(1);

  const other = await (await browser.newContext()).newPage();
  await open(other);
  await other.setInputFiles('#file', json(backup));
  await expect(other.locator('#dlg')).toContainText('1 has a cover photo');
  await other.click('[data-act=merge]');
  await expect(other.locator('#toast')).toContainText('1 book added');
  await other.reload();
  await other.click('.spine[aria-label^="Traveller"]');
  await expect(other.locator('#dlg .cover img')).toBeVisible();

  const key = Object.keys(backup.covers)[0];
  const bad = {
    books: [{ title: 'Bad', cover: key + 'z' }],
    covers: { [key + 'z']: 'https://example.com/track.png' },
  };
  await other.keyboard.press('Escape');
  await other.setInputFiles('#file', json(bad));
  await other.click('[data-act=replace]');
  await expect.poll(async () => (await saved(other)).books.length).toBe(1);
  expect((await saved(other)).books[0].cover).toBe('');
});

test('without IndexedDB the photo still works and the reader is told it will not last', async ({
  page,
}) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new Error('blocked');
    };
  });
  const errors = await open(page);
  await addWithPhoto(page, 'Brief');
  await submit(page);
  await expect(page.locator('#toast')).toContainText('could not store the photo');
  await page.click('.spine[aria-label^="Brief"]');
  await expect(page.locator('#dlg .cover img')).toBeVisible();
  expect(errors).toEqual([]);
});
