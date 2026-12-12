import assert from 'node:assert/strict';

export async function verifyInspectionTransition(page, base) {
  // Next and Previous follow the collection's own order, wrapping at either end.
  const order = (await (await fetch(base + '/api/v1/gallery')).json()).artworks;
  const at = (step) => order[(order.findIndex((work) => work.slug === 'a-rose-in-the-quiet') + step) % order.length];
  const [first, second] = [at(1), at(2)];
  await page.goto(base + '/catalog');
  await page.locator('#catalog-title-a-rose-in-the-quiet').click();
  const title = page.locator('#artwork-title');
  const next = page.getByRole('button', { name: 'Next work' });
  const previous = page.getByRole('button', { name: 'Previous work' });
  const original = await title.textContent();
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    window.pendingArtwork = [];
    HTMLImageElement.prototype.decode = function () {
      return new Promise((resolve, reject) => window.pendingArtwork.push({
        ready: () => decode.call(this).then(resolve, reject),
        fail: () => reject(new Error('Simulated image failure')),
      }));
    };
  });
  const pending = (count) => page.waitForFunction(n => window.pendingArtwork.length === n, count);
  await next.click();
  await pending(1);
  assert.equal(await title.textContent(), original);
  await next.click();
  await pending(2);
  await page.evaluate(() => window.pendingArtwork[1].ready());
  await page.getByRole('heading', { name: second.title, exact: true }).waitFor();
  await page.evaluate(() => window.pendingArtwork[0].ready());
  assert.equal(await title.textContent(), second.title);
  await previous.click();
  await pending(3);
  await page.evaluate(() => window.pendingArtwork[2].fail());
  await page.getByText(`Image unavailable for ${first.title}.`).waitFor();
  await previous.click();
  await pending(4);
  await page.goBack();
  await page.waitForURL('**/catalog');
  await page.evaluate(() => window.pendingArtwork[3].ready());
  assert.equal(await page.locator('.inspection').count(), 0);
}
