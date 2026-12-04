import { verifyArtworkPublication } from './verification/verifyArtworkPublication.mjs';
import { verifyGallerySettings } from './verification/verifyGallerySettings.mjs';
import { chromium, request as playwrightRequest } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3000';
const credentials = await readFile('.data/owner-access.txt', 'utf8');
const email = credentials.match(/^Email: (.+)$/m)[1],
  password = credentials.match(/^Password: (.+)$/m)[1];
function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const c of secret.toUpperCase().replace(/=+$/, '')) {
    bits += alphabet.indexOf(c).toString(2).padStart(5, '0');
  }
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const offset = digest.at(-1) & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
}
await mkdir('.preview-logs', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const mobile = process.env.CMS_MOBILE === 'true';
const context = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  hasTouch: mobile,
  isMobile: mobile,
});
const page = await context.newPage();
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
  await page.goto(base + '/admin');
  await page.getByLabel('Email address', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Continue to your space' }).click();
  await page.waitForTimeout(600);
  if (
    await page
      .getByRole('alert')
      .isVisible()
      .catch(() => false)
  ) {
    const mail = await fetch('http://127.0.0.1:8025/api/v1/messages').then((r) => r.json());
    assert(mail.messages.length);
    const message = await fetch('http://127.0.0.1:8025/api/v1/message/' + mail.messages[0].ID).then((r) =>
      r.json(),
    );
    const link = message.Text.match(/http:\/\/127\.0\.0\.1:3000\/api\/auth\/verify-email[^\s]+/)[0];
    await page.goto(link);
    await page.getByLabel('Email address', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Continue to your space' }).click();
    check('Unverified account refused; verification email delivered to local test inbox');
  }
  await page.getByRole('heading', { name: 'Keep this space yours.' }).waitFor();
  stale = await playwrightRequest.newContext({ baseURL: base, extraHTTPHeaders: { Origin: base } });
  assert.equal(
    (
      await stale.post('/api/auth/sign-in/email', { data: { email, password, callbackURL: '/admin' } })
    ).status(),
    200,
  );
  assert.equal((await stale.get('/api/v1/admin/letter')).status(), 403);
  await page.getByLabel('Confirm your password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Set up authenticator' }).click();
  await page.locator('.mfa-enrollment code').waitFor({ state: 'attached' });
  const secret = await page.locator('.mfa-enrollment code').textContent();
  assert.equal((await page.request.get(base + '/api/v1/admin/artworks')).status(), 403);
  await page.getByLabel('Authenticator code', { exact: true }).fill(totp(secret));
  await page.getByRole('button', { name: 'Continue to your space' }).click();
  await page.locator('.admin-shell').waitFor();
  assert.equal((await page.request.get(base + '/api/v1/admin/artworks')).status(), 200);
  assert([401, 403].includes((await stale.get('/api/v1/admin/artworks')).status()));
  assert(
    [401, 403].includes(
      (await stale.post('/api/auth/two-factor/get-totp-uri', { data: { password } })).status(),
    ),
  );
  assert(
    [401, 403].includes((await stale.post('/api/auth/two-factor/disable', { data: { password } })).status()),
  );
  check(
    'MFA enrollment required; completed TOTP grants artist access; stale password-only session cannot read, disable or bypass MFA',
  );
  const privateLetter = await page.request.get(base + '/api/v1/admin/letter').then((r) => r.json());
  assert(privateLetter.letter.length > 0);
  const homeHtml = await page.request.get(base + '/').then((r) => r.text());
  assert(!homeHtml.includes(privateLetter.letter));
  check('Verified MFA artist can retrieve letter; public HTML omits it');
  await page.getByRole('button', { name: 'A note for you', exact: true }).click();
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
  await page.getByRole('button', { name: 'Your collection', exact: true }).click();
  check('Private letter editing persists and never reaches public HTML; original sample restored');
  await page.screenshot({
    path: mobile ? '.preview-logs/artist-dashboard-mobile.png' : '.preview-logs/artist-dashboard-desktop.png',
    fullPage: true,
  });
  await verifyArtworkPublication({ page, base, stale, check });
  await verifyGallerySettings({ page, base, context, check });
  // Reset the local test MFA enrollment so the recipient can enroll her own authenticator.
  const disabled = await page.request.post(base + '/api/auth/two-factor/disable', {
    data: { password },
    headers: { Origin: base },
  });
  assert.equal(disabled.status(), 200);
  await page.request.post(base + '/api/auth/sign-out', { data: {}, headers: { Origin: base } });
  check('Local test enrollment reset after checks; owner can enroll a personal authenticator');
} finally {
  await stale?.dispose();
  await browser.close();
  await writeFile(
    mobile ? '.preview-logs/mobile-cms-verification.json' : '.preview-logs/api-and-cms-verification.json',
    JSON.stringify(report, null, 2),
  );
}
