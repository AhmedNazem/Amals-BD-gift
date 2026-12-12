// The welcome on the artist's first visit: three pages, Next / Back / Skip / Begin, remembered afterwards,
// and fully on screen at her laptop size and on a phone, in both languages. Studio data is mocked.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { revealFixture } from './verification/reveal-fixture.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const words = {
  en: { pages: ['This is your studio.', 'Add a painting.', 'Make the room yours.'], next: 'Next', back: 'Back', begin: 'Begin', skip: 'Skip' },
  ar: { pages: ['هذا مرسمكِ.', 'أضيفي لوحة.', 'اجعلي القاعة لكِ.'], next: 'التالي', back: 'رجوع', begin: 'لنبدأ', skip: 'تخطّي' },
};
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir('.preview-logs/studio-welcome', { recursive: true });
try {
  for (const lang of ['en', 'ar']) for (const [width, height] of [[1366, 607], [390, 664]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 });
    const errors = []; page.on('pageerror', (error) => errors.push(error.message));
    await revealFixture(page, gallery, { firstVisit: true });
    const t = words[lang], button = (name) => page.getByRole('button', { name, exact: true });
    const dialog = page.getByRole('dialog');
    const heading = () => dialog.locator('#welcome-title').innerText();
    await page.goto(base + '/' + lang + '/admin');
    await dialog.waitFor();
    await page.waitForTimeout(1200); // let it rise into place before measuring
    assert.equal(await heading(), t.pages[0]);
    const box = await dialog.boundingBox();
    assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, 'the welcome fits on screen');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scrolling');
    await page.screenshot({ path: `.preview-logs/studio-welcome/${lang}-${width}.png` });
    await button(t.next).click(); assert.equal(await heading(), t.pages[1]);
    await button(t.back).click(); assert.equal(await heading(), t.pages[0]);
    await button(t.next).click(); await button(t.next).click();
    assert.equal(await heading(), t.pages[2]);
    await button(t.begin).click();
    await dialog.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => localStorage.getItem('studio-welcome-seen')), '1');
    // Remembered: the next visit opens straight into the studio.
    await page.reload(); await page.locator('.admin-artwork-row').first().waitFor(); await page.waitForTimeout(1500);
    assert.equal(await dialog.count(), 0, 'the welcome does not return');
    // It can be shown again on purpose, and Skip closes it at once.
    await page.goto(base + '/' + lang + '/admin?welcome');
    await dialog.waitFor(); await button(t.skip).click();
    await dialog.waitFor({ state: 'detached' });
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS studio welcome: three pages, Next/Back/Skip/Begin, remembered, on screen ${lang} ${width}x${height}`);
  }
} finally { await browser.close(); }
