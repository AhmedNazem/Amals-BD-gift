import assert from 'node:assert/strict';
import { revealEmail } from '@amal/shared/contact-email';

// Her address leaves the API scrambled; the page unscrambles it only for a visitor reaching to write.
const publicEmail = async (page, base) => {
  const text = await page.request.get(base + '/api/v1/gallery').then((r) => r.text());
  assert(!text.includes('@amal.test'), 'the public gallery data never carries a readable address');
  return revealEmail(JSON.parse(text).settings.email);
};

export async function verifyGallerySettings({ page, base, context, check }) {
  const originalSettings = await page.request.get(base + '/api/v1/admin/settings').then((r) => r.json());
  await page.getByRole('link', { name: 'Gallery details', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill('enquiries@amal.test');
  await page.getByLabel('Exhibition title', { exact: true }).fill('A room that blooms');
  await page
    .getByLabel('Artist statement', { exact: true })
    .fill('A test statement in the atelier.');
  await page.getByRole('button', { name: 'Save gallery details' }).click();
  await page.waitForTimeout(350);
  assert.equal(await publicEmail(page, base), 'enquiries@amal.test');
  await page.getByLabel('Email', { exact: true }).fill('second-enquiry@amal.test');
  const secondSave = page.waitForResponse(
    (r) => r.url().endsWith('/api/v1/admin/settings') && r.request().method() === 'PATCH',
  );
  await page.getByRole('button', { name: 'Save gallery details' }).click();
  assert.equal((await secondSave).status(), 200);
  assert.equal(await publicEmail(page, base), 'second-enquiry@amal.test');
  check('Two consecutive settings saves use the latest revision');
  const visitor = await context.newPage();
  await visitor.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(await visitor.locator('.plaque-transcript h1').textContent(), 'A room that blooms');
  assert.equal(await visitor.locator('.plaque-transcript p').textContent(), 'A test statement in the atelier.');
  await visitor.close();
  check('Saved title and statement appear in the room');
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
}
