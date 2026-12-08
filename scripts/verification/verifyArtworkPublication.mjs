import { checkEntranceDraft, publishEntrance, restoreEntrance } from './verifyEntranceCuration.mjs';
import assert from 'node:assert/strict';

export async function verifyArtworkPublication({ page, base, stale, check }) {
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
  await checkEntranceDraft({page,base,work});
  const row = () => page.locator('.admin-artwork-row').filter({ hasText: 'A test of persistence' });
  await Promise.all([
    page.waitForResponse(r => r.url().endsWith('/artworks/' + work.id + '/publication') && r.request().method() === 'POST'),
    row().getByRole('button', { name: 'Publish', exact: true }).click(),
  ]);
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
  await Promise.all([
    page.waitForResponse(r => r.url().endsWith('/artworks/' + work.id + '/publication') && r.request().method() === 'POST'),
    row().getByRole('button', { name: 'Publish edits', exact: true }).click(),
  ]);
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
  await publishEntrance({page,base,work});
  await row()
    .getByRole('button', { name: /^Unpublish(?: work)?$/ })
    .click();
  await page.waitForTimeout(400);
  assert.equal((await page.request.get(base + '/api/v1/artworks/' + work.slug)).status(), 404);
  assert.equal((await page.request.get(base + '/api/v1/media/' + work.imageId + '/detail')).status(), 404);
  check('Unpublish immediately revokes public detail and old media URL');
  await restoreEntrance({page,base});
  check('Room slots persisted, previewed privately, published independently and withdrew an unpublished work');
  await row().getByRole('button', { name: 'Delete work', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete work', exact: true }).click();
  await row().waitFor({ state: 'detached' });
}
