import { returningArtist } from './verification/returning-artist.mjs';
import { verifyArtworkPublication } from './verification/verifyArtworkPublication.mjs';
import { verifyGallerySettings } from './verification/verifyGallerySettings.mjs';
import { chromium, request as playwrightRequest } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { signInWithEmailCode } from './verification/email-code.mjs';
import assert from 'node:assert/strict';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
if (!['127.0.0.1', 'localhost'].includes(new URL(base).hostname)) {
  throw new Error('Run the CMS verification suite against a local test instance.');
}
const credentials = await readFile(process.env.GALLERY_VERIFY_OWNER_FILE || '.data/owner-access.txt', 'utf8');
const email = credentials.match(/^Email: (.+)$/m)[1],
  password = credentials.match(/^Password: (.+)$/m)[1];
await mkdir('.preview-logs', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const mobile = process.env.CMS_MOBILE === 'true';
const context = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  hasTouch: mobile,
  isMobile: mobile,
});
await returningArtist(context);
const page = await context.newPage();
await page.addLocatorHandler(page.locator('.note-later'), async button => { await button.click(); });
const report = {
  browser: mobile
    ? 'Chrome on Windows, 390 × 844 touch emulation. Not a physical phone.'
    : 'Chrome headless on Windows, desktop viewport. Not a physical phone.',
  checks: [],
  consoleErrors: [],
};
page.on('pageerror', (e) => report.consoleErrors.push(e.message));
const check = (name) => {
  report.checks.push(name);
  console.log('PASS ' + name);
};
let stale;
try {
  assert.equal((await page.request.get(base + '/api/v1/admin/letter')).status(), 401);
  assert.equal((await page.request.get(base + '/api/v1/admin/artworks')).status(), 401);
  const publicGallery = await page.request.get(base + '/api/v1/gallery').then((r) => r.json());
  assert.equal(publicGallery.artworks.length, 3);
  assert(!JSON.stringify(publicGallery).includes('letter'));
  check('Anonymous gallery omits letter and owner data; CMS and letter reject anonymous requests');
  stale = await playwrightRequest.newContext({ baseURL: base, extraHTTPHeaders: { Origin: base } });
  assert.equal((await stale.post('/api/auth/sign-in/email', { data: { email, password } })).status(), 404);
  assert.equal((await stale.get('/api/v1/admin/artworks')).status(), 401);
  await signInWithEmailCode(page, base, email);
  assert.equal((await page.request.get(base + '/api/v1/admin/artworks')).status(), 200);
  check('Email OTP signs in the invited artist; legacy password login and anonymous CMS access are refused');
  const privateLetter = await page.request.get(base + '/api/v1/admin/letter').then((r) => r.json());
  assert(privateLetter.letter.length > 0);
  const homeHtml = await page.request.get(base + '/').then((r) => r.text());
  assert(!homeHtml.includes(privateLetter.letter));
  check('Email-verified artist can retrieve letter; public HTML omits it');
  await page.getByRole('link', { name: 'A note for you', exact: true }).click();
  await page.getByRole('button', { name: 'Edit private note', exact: true }).click();
  await page.getByLabel('Letter', { exact: true }).fill('A private QA note for Amal.');
  await page.getByRole('button', { name: 'Save private note', exact: true }).click();
  await page.waitForTimeout(300);
  const editedLetter = await page.request.get(base + '/api/v1/admin/letter').then((r) => r.json());
  assert.equal(editedLetter.letter, 'A private QA note for Amal.');
  assert(!(await page.request.get(base + '/').then((r) => r.text())).includes('A private QA note for Amal.'));
  await page.getByRole('button', { name: 'Edit private note', exact: true }).click();
  await page.getByLabel('Letter', { exact: true }).fill(privateLetter.letter);
  await page.getByRole('button', { name: 'Save private note', exact: true }).click();
  await page.waitForTimeout(300);
  await page.getByRole('link', { name: 'Your collection', exact: true }).click();
  check('Private letter editing persists and never reaches public HTML; original sample restored');
  await page.screenshot({
    path: mobile ? '.preview-logs/artist-dashboard-mobile.png' : '.preview-logs/artist-dashboard-desktop.png',
    fullPage: true,
  });
  await verifyArtworkPublication({ page, base, stale, check });
  await verifyGallerySettings({ page, base, context, check });
  await page.request.post(base + '/api/auth/sign-out', { data: {}, headers: { Origin: base } });
  check('Artist signed out after verification');
} finally {
  await stale?.dispose();
  await browser.close();
  await writeFile(
    mobile ? '.preview-logs/mobile-cms-verification.json' : '.preview-logs/api-and-cms-verification.json',
    JSON.stringify(report, null, 2),
  );
}
