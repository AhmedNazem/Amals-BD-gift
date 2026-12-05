import assert from 'node:assert/strict';

export async function verifyGallerySettings({ page, base, context, check }) {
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
  assert.equal(await visitor.locator('.plaque-transcript h1').textContent(), 'A room that blooms');
  assert.equal(await visitor.locator('.plaque-transcript p').textContent(), 'A test statement in the atelier.');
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
}
