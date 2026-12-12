import assert from 'node:assert/strict';
import { verifyInspectionTransition } from './verifyInspectionTransition.mjs';

export async function verifyCatalogReturn(page, base) {
  await page.goto(base + '/catalog');
  const search = page.getByRole('searchbox', { name: 'Search the collection' });
  const title = page.locator('#catalog-title-a-little-nocturne');
  await search.fill('nocturne');
  await title.scrollIntoViewIfNeeded();
  // With a mouse the page scrolls smoothly; read where it rests, not where it is passing through.
  await page.waitForFunction(() => new Promise((done) => {
    const y = scrollY; setTimeout(() => done(scrollY === y), 250);
  }));
  const position = await page.evaluate(() => window.scrollY);
  await title.click();
  // The catalog cycles every published work in the collection's order, wrapping after the last.
  const order = (await (await fetch(base + '/api/v1/gallery')).json()).artworks.map((work) => work.slug);
  await page.getByRole('button', { name: 'Next work' }).click();
  await page.waitForURL('**/gallery/' + order[(order.indexOf('a-little-nocturne') + 1) % order.length]);
  await page.getByRole('button', { name: 'Close painting' }).click();
  await page.waitForURL('**/catalog');
  await page.waitForFunction(() => document.activeElement?.id === 'catalog-title-a-little-nocturne');
  assert.equal(await search.inputValue(), 'nocturne');
  assert(Math.abs(await page.evaluate(() => window.scrollY) - position) < 2);
  await verifyInspectionTransition(page, base);
}
