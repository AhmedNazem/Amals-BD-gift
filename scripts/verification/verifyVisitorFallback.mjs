import assert from 'node:assert/strict';

export async function verifyVisitorFallback({ browser, base, report, check }) {
  const noGl = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await noGl.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...args);
    };
  });
  const fallback = await noGl.newPage();
  await fallback.goto(base + '/');
  await fallback.getByRole('heading', { name: 'Things that stay with you.' }).waitFor();
  assert.equal(await fallback.locator('.catalog-work').count(), 3);
  await noGl.close();
  check('WebGL unavailable opens a complete searchable HTML catalog');
  const failure = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const failed = await failure.newPage();
  await failed.route('**/api/v1/media/*/texture', (route) => route.abort());
  await failed.goto(base + '/');
  await failed.getByRole('button', { name: 'Retry 3D', exact: true }).waitFor({ timeout: 30000 });
  assert.equal(await failed.locator('.catalog-work').count(), 3);
  await failure.close();
  check('A failed scene texture shows full catalog and Retry 3D');
  const slow = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const cold = await slow.newPage();
  const cdp = await slow.newCDPSession(cold);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: 200000,
    uploadThroughput: 100000,
    latency: 150,
  });
  const start = Date.now();
  await cold.goto(base + '/gallery/a-rose-in-the-quiet', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await cold.locator('.inspection-art').evaluate((img) => img.decode());
  report.coldDetail = {
    simulatedNetwork: '1.6 Mbps down, 150 ms latency, cold cache',
    timeToArtworkMs: Date.now() - start,
    ...(await cold.evaluate(() => ({
      webglCanvas: document.querySelectorAll('canvas').length,
      bytesTransferredBeforeUsefulView: performance
        .getEntriesByType('resource')
        .reduce((n, r) => n + (r.transferSize || 0), 0),
    }))),
  };
  assert.equal(report.coldDetail.webglCanvas, 0);
  // The price always shows; the enquiry link once the artist has set her email or WhatsApp.
  assert(await cold.locator('.quote-price').isVisible());
  const { settings } = await (await fetch(base + '/api/v1/gallery')).json();
  const contact = settings.email ? 'Enquire about this piece' : settings.whatsapp ? 'Enquire on WhatsApp' : null;
  if (contact) assert(await cold.getByRole('link', { name: contact }).isVisible());
  await slow.close();
  check(
    'Cold direct artwork under mobile throttling renders artwork and enquiry independently of the 3D bundle',
  );
}
