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
  await page.getByRole('button', { name: 'Add a work', exact: true }).click();
  await page.locator('input[type=file]').setInputFiles('assets/studies/rose-study.png');
  await page
    .getByText('Image ready. Save your work to keep this change.', { exact: true })
    .waitFor({ timeout: 60000 });
  await page.getByLabel('Title', { exact: true }).fill('A test of persistence');
  await page.getByLabel('Price', { exact: true }).fill('125.50');
  await page
    .getByLabel('Image description', { exact: true })
    .fill('A rose study used for a local integration check');
  await page.getByRole('button', { name: 'Preview privately', exact: true }).click();
  await page.getByRole('heading', { name: 'A test of persistence', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Close painting' }).click();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await page
    .locator('.artwork-list')
    .getByRole('button', { name: 'A test of persistence', exact: true })
    .waitFor();
  await page.reload();
  await page
    .locator('.artwork-list')
    .getByRole('button', { name: 'A test of persistence', exact: true })
    .waitFor();
  let list = await page.request.get(base + '/api/v1/admin/artworks').then((r) => r.json());
  let work = list.items.find((a) => a.title === 'A test of persistence');
  assert(work);
  assert.equal((await page.request.get(base + '/api/v1/artworks/' + work.slug)).status(), 404);
  assert.equal((await stale.get(base + '/api/v1/media/' + work.imageId + '/detail')).status(), 404);
  assert(
    [401, 403].includes((await stale.get(base + '/api/v1/admin/media/' + work.imageId + '/detail')).status()),
  );
  assert(
    [401, 403].includes(
      (
        await page.request.get(
          'http://127.0.0.1:9000/amal-private/derivatives/' + work.imageId + '/detail.webp',
        )
      ).status(),
    ),
  );
  check(
    'Real presigned upload processed; private preview, draft persistence, unpublished slug and direct origin protection verified',
  );
  const row = () => page.locator('.admin-artwork-row').filter({ hasText: 'A test of persistence' });
  await row().getByRole('button', { name: 'Publish', exact: true }).click();
  await page.waitForTimeout(500);
  const published = await page.request.get(base + '/api/v1/artworks/' + work.slug).then((r) => r.json());
  assert.equal(published.price, '125.5');
  await row().getByRole('button', { name: 'Edit work', exact: true }).click();
  await page.getByLabel('Price', { exact: true }).fill('130.55');
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await row().waitFor();
  assert.equal(
    (await page.request.get(base + '/api/v1/artworks/' + work.slug).then((r) => r.json())).price,
    '125.5',
  );
  const staleEdit = await page.request.patch(base + '/api/v1/admin/artworks/' + work.id, {
    headers: { Origin: base },
    data: { ...work, price: '129', revision: 1 },
  });
  assert.equal(staleEdit.status(), 409);
  await row().getByRole('button', { name: 'Publish edits', exact: true }).click();
  await page.waitForTimeout(400);
  assert.equal(
    (await page.request.get(base + '/api/v1/artworks/' + work.slug).then((r) => r.json())).price,
    '130.55',
  );
  const detailHtml = await page.request.get(base + '/gallery/' + work.slug).then((r) => r.text());
  assert(detailHtml.includes('130.55'));
  check(
    'Publication and private editing use separate snapshots; stale revision rejected; SSR detail reflects republished price',
  );
  await row()
    .getByRole('button', { name: /Move .* earlier/ })
    .click();
  await page.waitForTimeout(400);
  let ordered = await page.request.get(base + '/api/v1/artworks?limit=100').then((r) => r.json());
  assert.equal(ordered.items[2].id, work.id);
  const reorderedAdmin = await page.request.get(base + '/api/v1/admin/artworks').then((r) => r.json());
  assert.equal(reorderedAdmin.items.find((a) => a.id === work.id).hasUnpublishedChanges, false);
  check('Reordering transaction updates published gallery ordering');
  await row()
    .getByRole('button', { name: /^Unpublish(?: work)?$/ })
    .click();
  await page.waitForTimeout(400);
  assert.equal((await page.request.get(base + '/api/v1/artworks/' + work.slug)).status(), 404);
  assert.equal((await page.request.get(base + '/api/v1/media/' + work.imageId + '/detail')).status(), 404);
  check('Unpublish immediately revokes public detail and old media URL');
  await row().getByRole('button', { name: 'Delete work', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete work', exact: true }).click();
  await row().waitFor({ state: 'detached' });
  const originalSettings = await page.request.get(base + '/api/v1/admin/settings').then((r) => r.json());
  await page.getByRole('button', { name: 'Gallery details', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill('enquiries@amal.test');
  await page.getByLabel('Exhibition title', { exact: true }).fill('A room that blooms');
  await page
    .getByLabel('Artist statement', { exact: true })
    .fill('A test statement in the atelier.');
  await page.getByRole('button', { name: 'Save gallery details' }).click();
  await page.waitForTimeout(350);
  const contact = await page.request.get(base + '/api/v1/gallery').then((r) => r.json());
  assert.equal(contact.settings.email, 'enquiries@amal.test');
  await page.getByLabel('Email', { exact: true }).fill('second-enquiry@amal.test');
  const secondSave = page.waitForResponse(
    (r) => r.url().endsWith('/api/v1/admin/settings') && r.request().method() === 'PATCH',
  );
  await page.getByRole('button', { name: 'Save gallery details' }).click();
  assert.equal((await secondSave).status(), 200);
  assert.equal(
    (await page.request.get(base + '/api/v1/gallery').then((r) => r.json())).settings.email,
    'second-enquiry@amal.test',
  );
  check('Two consecutive settings saves use the latest revision');
  const visitor = await context.newPage();
  await visitor.goto(base + '/', { waitUntil: 'networkidle' });
  assert((await visitor.locator('.atelier-inscription').innerText()).includes('A room that blooms'));
  assert.equal(await visitor.locator('.wall-statement').innerText(), 'A test statement in the atelier.');
  await visitor.goto(base + '/catalog');
  assert.equal(await visitor.locator('.catalog-heading .eyebrow').innerText(), 'A room that blooms');
  await visitor.close();
  check('Saved title and statement appear consistently in the room and catalog');
  const current = await page.request.get(base + '/api/v1/admin/settings').then((r) => r.json());
  await page.request.patch(base + '/api/v1/admin/settings', {
    headers: { Origin: base },
    data: {
      ...originalSettings,
      email: originalSettings.email || '',
      whatsapp: originalSettings.whatsapp || '',
      instagram: originalSettings.instagram || '',
      revision: current.revision,
    },
  });
  check('Contact settings persist and are reflected in public gallery; placeholders restored');
  assert.equal(
    (
      await page.request.patch(base + '/api/v1/admin/settings', {
        headers: { Origin: 'https://untrusted.invalid' },
        data: {},
      })
    ).status(),
    403,
  );
  assert.equal(
    (
      await page.request.post(base + '/api/v1/admin/uploads', {
        headers: { Origin: base },
        data: { contentType: 'image/svg+xml' },
      })
    ).status(),
    400,
  );
  check('Cross-origin mutation and unsupported image type are rejected');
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
