const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect } = require('@playwright/test');

const KEY = 'reading-atlas:v1';
const url = pathToFileURL(path.join(__dirname, '..', 'reading-atlas.html')).href;

const open = async (page, room = 'shelf') => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${url}#${room}`);
  await expect(page.locator('main h1')).toBeVisible();
  return errors;
};
const go = async (page, room) => {
  await page.evaluate((r) => (location.hash = r), room);
  await expect(page.locator('body')).toHaveAttribute('data-view', room);
};
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const bookNamed = async (page, title) => (await saved(page)).books.find((b) => b.title === title);

// A picture drawn in the page, returned as an upload: left half one colour, right half another.
const picture = async (
  page,
  { w = 600, h = 400, left = '#2C3550', right = '#EFA3C8', type = 'image/png' } = {},
) => {
  const data = await page.evaluate(
    (o) => {
      const c = Object.assign(document.createElement('canvas'), { width: o.w, height: o.h });
      const g = c.getContext('2d');
      g.fillStyle = o.left;
      g.fillRect(0, 0, o.w / 2, o.h);
      g.fillStyle = o.right;
      g.fillRect(o.w / 2, 0, o.w / 2, o.h);
      return c.toDataURL(o.type).split(',')[1];
    },
    { w, h, left, right, type },
  );
  return { name: 'cover.png', mimeType: type, buffer: Buffer.from(data, 'base64') };
};
const json = (value, name = 'backup.json') => ({
  name,
  mimeType: 'application/json',
  buffer: Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)),
});

module.exports = { KEY, url, open, go, saved, bookNamed, picture, json };
