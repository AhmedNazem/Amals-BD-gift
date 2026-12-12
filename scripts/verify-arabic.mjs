import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
// Checks the Arabic screens and the language switch. GALLERY_VERIFY_URL: the server to check.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const slug = gallery.artworks[0].slug;
const feminine = /ابحثي|استفسري|شاهدي|حاولي|اختاري|افتحي|انسخي|أرسلي|قولي|اكتشفي|تصفّحي|استخدمي|انتقلي/;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const pass = (name) => console.log('PASS ' + name);
try {
  const page = await (await browser.newContext({ locale: 'ar' })).newPage();
  const visibleText = () => page.locator('body').innerText();

  await page.goto(base + '/catalog');
  assert.equal(new URL(page.url()).pathname, '/ar/catalog');
  pass('An Arabic browser lands on the Arabic catalog');
  await page.getByPlaceholder('البحث عن لوحة…').waitFor();
  assert.equal(await page.locator('a[hreflang="en"]').getAttribute('href'), '/en/catalog');
  assert.doesNotMatch(await visibleText(), feminine);
  pass('Catalog reads in neutral Arabic with a switch to English');

  await page.goto(`${base}/ar/gallery/${slug}`);
  await page.getByRole('button', { name: 'تأمّل التفاصيل' }).waitFor();
  // Visitors write to the artist outside the site; the links appear once she has set her email or WhatsApp.
  const contact = gallery.settings.email ? 'الاستفسار عن هذا العمل' : gallery.settings.whatsapp ? 'الاستفسار عبر واتساب' : null;
  if (contact) await page.getByRole('link', { name: contact }).waitFor();
  assert.doesNotMatch(await visibleText(), feminine);
  pass(`Artwork page is in Arabic${contact ? ', with the Arabic enquiry link' : ' (no contact set, so no enquiry link)'}`);

  await page.goto(base + '/ar?room=gallery');
  await page.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 90000 });
  await page.getByRole('button', { name: 'القائمة', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'استكشاف مجموعة أمل' });
  await menu.waitFor();
  // The link is aimed at the room as it is at the moment of the click.
  await menu.locator('a[hreflang="en"]').click();
  await page.waitForURL((url) => url.pathname === '/en' && url.searchParams.get('room') === 'gallery');
  pass('3D menu is in Arabic and switches to the same room in English');

  const missing = await page.goto(base + '/ar/no-such-wall');
  assert.equal(missing.status(), 404);
  await page.getByRole('heading', { name: 'إطارٌ فارغ.' }).waitFor();
  pass('404 page is in Arabic');

  await page.goto(base + '/en/catalog');
  await page.getByPlaceholder('Find a painting…').waitFor();
  assert.equal(await page.locator('a[hreflang="ar"]').getAttribute('href'), '/ar/catalog');
  await page.goto(base + '/');
  assert.equal(new URL(page.url()).pathname, '/en');
  pass('Choosing English is remembered over the Arabic browser');
} finally {
  await browser.close();
}
