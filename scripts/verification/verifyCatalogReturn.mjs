import assert from 'node:assert/strict';
import { verifyInspectionTransition } from './verifyInspectionTransition.mjs';

export async function verifyCatalogReturn(page, base) {
  await page.goto(base + '/catalog');
  const search = page.getByRole('searchbox', { name: 'Search the collection' });
  const title = page.locator('#catalog-title-a-little-nocturne');
  await search.fill('nocturne');
  await title.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  await title.click();
  await page.getByRole('button', { name: 'Next work' }).click();
  await page.waitForURL('**/gallery/a-rose-in-the-quiet');
  await page.getByRole('button', { name: 'Close painting' }).click();
  await page.waitForURL('**/catalog');
  await page.waitForFunction(() => document.activeElement?.id === 'catalog-title-a-little-nocturne');
  assert.equal(await search.inputValue(), 'nocturne');
  assert(Math.abs(await page.evaluate(() => window.scrollY) - position) < 2);
  await verifyInspectionTransition(page, base);
}
