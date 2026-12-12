import { returningArtist } from './verification/returning-artist.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
// Artist space with fixture data (no sign-in, no writes): Arabic fields save, switch, artist link.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const items = gallery.artworks.map((a, i) => ({ ...a, imageId: 'x' + i, status: 'PUBLISHED', revision: 1, hasUnpublishedChanges: false }));
const fixtures = {
  session: { name: 'Artist', email: 'artist@amal.test', emailVerified: true, role: 'artist' },
  settings: gallery.settings,
  artworks: { items, total: items.length },
  enquiries: { enquiries: [] },
  letter: { letter: '', letterAr: '', signature: '', revision: 1 },
  room: { roomRevision: 1, roomDraft: null, roomPrevious: null, roomLayout: null },
};
const saved = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const pass = (name) => console.log('PASS ' + name);
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await returningArtist(page);
  await page.route('**/api/v1/admin/**', (route) => {
    const request = route.request();
    const key = new URL(request.url()).pathname.split('/').pop();
    if (request.method() !== 'GET') {
      saved.push({ path: new URL(request.url()).pathname, body: request.postDataJSON() });
      // Like the API, a save answers with what was saved, so the editor knows nothing is left unsaved.
      return route.fulfill({ json: key === 'settings' ? fixtures.settings : { ...items[0], ...request.postDataJSON(), revision: items[0].revision + 1 } });
    }
    return fixtures[key] ? route.fulfill({ json: fixtures[key] }) : route.fulfill({ status: 404, json: { message: 'fixture missing' } });
  });
  await page.goto(base + '/en/admin', { waitUntil: 'networkidle' });
  await page.waitForSelector('.admin-shell');
  assert.equal(await page.locator('.admin-sidebar a[hreflang="ar"]').getAttribute('href'), '/ar/admin');
  pass('Artist space offers Arabic');

  await page.locator('.admin-thumbnail').first().click();
  // The switch stays while a painting is open; leaving a changed draft asks first (verify-editor-language).
  assert.equal(await page.locator('.admin-sidebar a[hreflang="ar"]').count(), 1);
  pass('Switch stays available while a painting is open');
  const title = page.getByLabel('Title · Arabic');
  assert.equal(await title.getAttribute('dir'), 'rtl');
  await title.fill('وردة للاختبار');
  await page.getByLabel('The story · Arabic').fill('حكاية قصيرة.');
  await page.getByRole('button', { name: /Save draft/ }).click();
  await page.waitForTimeout(800);
  const art = saved.find((entry) => entry.path.includes('/artworks/'));
  assert.equal(art?.body.titleAr, 'وردة للاختبار');
  assert.equal(art?.body.descriptionAr, 'حكاية قصيرة.');
  pass('Arabic painting text is saved with the draft');

  await page.goto(base + '/en/admin', { waitUntil: 'networkidle' });
  await page.locator('.admin-sidebar nav a', { hasText: 'Gallery details' }).click();
  await page.getByLabel('Exhibition title · Arabic').fill('غرفة لأمل');
  await page.getByRole('button', { name: /Save gallery details/ }).click();
  await page.waitForTimeout(800);
  assert.equal(saved.find((entry) => entry.path.endsWith('/settings'))?.body.titleAr, 'غرفة لأمل');
  pass('Arabic exhibition title is saved');

  await page.goto(base + '/ar/catalog');
  await page.getByRole('navigation', { name: 'مدخل الفنانة' }).getByRole('link', { name: 'دخول الفنانة' }).waitFor();
  pass('Artist link reads in Arabic');
} finally {
  await browser.close();
}
