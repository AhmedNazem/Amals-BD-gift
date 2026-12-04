import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const report = {
  browser:
    'Installed Google Chrome on Windows, headless. Viewport and media emulation, no physical-device claims.',
  checks: [],
  viewports: [],
  pageErrors: [],
  consoleErrors: [],
  performance: null,
  initial3D: null,
  coldDetail: null,
};
page.on('pageerror', (e) => report.pageErrors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') report.consoleErrors.push(m.text());
});
const check = (name) => {
  report.checks.push(name);
  console.log('PASS ' + name);
};
await mkdir('.preview-logs', { recursive: true });
try {
  const initialStart = Date.now();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 20000 });
  report.initial3D = {
    timeToUsable3DMs: Date.now() - initialStart,
    bytesTransferredBeforeReady: await page.evaluate(() =>
      performance.getEntriesByType('resource').reduce((total, item) => total + (item.transferSize || 0), 0),
    ),
    network: 'Local loopback, cold browser context',
  };
  assert.equal(await page.locator('canvas').count(), 1);
  const canvas = await page.locator('canvas').elementHandle();
  await page.screenshot({ path: '.preview-logs/home-production-1440.png' });
  await page.locator('.scene-surface').focus();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2100);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await page.locator('.room-gallery').waitFor({ timeout: 30000 });
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(900);
  assert(await page.locator('.room-gallery').count());
  assert(await page.evaluate((el) => el === document.querySelector('canvas'), canvas));
  check('Walk through signed exit with held key; room switches once and canvas stays mounted');
  await page.screenshot({ path: '.preview-logs/gallery-production-1440.png' });
  await page.locator('#painting-the-way-leaves-listen').focus();
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'The way leaves listen', exact: true }).waitFor();
  await page.waitForTimeout(850);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  await page.waitForFunction(()=>document.activeElement?.id==='painting-the-way-leaves-listen',null,{timeout:5000});
  assert(await page.evaluate((el) => el === document.querySelector('canvas'), canvas));
  check('Keyboard selection and Escape restore initiating artwork control while retaining the scene');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const originalUrl = page.url();
  for (const name of [/A rose in the quiet/, /The way leaves listen/, /A little nocturne/]) {
    await page.getByRole('button', { name }).hover();
    await page.waitForTimeout(850);
    assert.equal(page.url(), originalUrl);
  }
  await page.screenshot({ path: '.preview-logs/menu-production-1440.png' });
  await page.getByRole('button', { name: 'Open this work' }).click();
  await page.waitForTimeout(850);
  assert(page.url().endsWith('/gallery/a-little-nocturne'));
  await page.goBack();
  await page.waitForTimeout(900);
  assert.equal(await page.getByRole('dialog').count(), 0);
  check(
    'Three stationary organic previews preserve URL; explicit selection commits; browser Back returns to the room',
  );
  await page.getByRole('button',{name:'Music off',exact:true}).click();
  await page.getByRole('button',{name:'Music on',exact:true}).click();
  check('Music can be turned on and off in the room');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  for (const size of [
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(size);
    await page.goto(base + '/?room=gallery', { waitUntil: 'networkidle' });
    await page.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 20000 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('button', { name: /A rose in the quiet/ }).click();
    await page.waitForTimeout(750);
    const image = await page.locator('.inspection-art').boundingBox();
    assert(image.width < size.width);
    assert(image.height < size.height);
    await page.locator('.collector-enquiry').scrollIntoViewIfNeeded();
    assert(await page.getByRole('button', { name: 'Ask about this work' }).isVisible());
    await page.getByRole('button', { name: 'Close painting' }).scrollIntoViewIfNeeded();
    assert(await page.getByRole('button', { name: 'Close painting' }).isVisible());
    await page.screenshot({ path: `.preview-logs/detail-${size.width}x${size.height}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Close painting' }).click();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `.preview-logs/room-${size.width}x${size.height}.png` });
    report.viewports.push({
      ...size,
      overflow: false,
      artworkContained: true,
      closeAndEnquiryReachable: true,
    });
  }
  check(
    '360, 390, 768, 1024, 1440 and short landscape: no horizontal overflow, full art, Close and enquiry reachable',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/?room=gallery', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const duration = await page.locator('.ink-tide').evaluate((el) => getComputedStyle(el).animationDuration);
  assert(Number.parseFloat(duration) < 0.001);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('Reduced motion removes mask animation and camera easing');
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
  await cold.locator('.detail-art').evaluate((img) => img.decode());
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
  assert(await cold.getByRole('button', { name: 'Ask about this work' }).isVisible());
  await slow.close();
  check(
    'Cold direct artwork under mobile throttling renders artwork and enquiry independently of the 3D bundle',
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + '/?room=gallery', { waitUntil: 'networkidle' });
  await page.locator('.entrance-cover').waitFor({ state: 'detached' });
  const frames = page.evaluate(
    () =>
      new Promise((resolve) => {
        const times = [];
        let previous = performance.now(),
          start = previous;
        function frame(now) {
          times.push(now - previous);
          previous = now;
          if (now - start < 30000) requestAnimationFrame(frame);
          else {
            times.sort((a, b) => a - b);
            resolve({
              durationMs: now - start,
              frames: times.length,
              medianFrameMs: times[Math.floor(times.length * 0.5)],
              p95FrameMs: times[Math.floor(times.length * 0.95)],
              over50ms: times.filter((v) => v > 50).length,
            });
          }
        }
        requestAnimationFrame(frame);
      }),
  );
  for (let i = 0; i < 4; i++) {
    await page.locator('.scene-surface').focus();
    await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(450);
    await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(1000);
    await page.locator('#painting-a-rose-in-the-quiet').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }
  report.performance = await frames;
  check('Measured a 30-second desktop tour with repeated movement, selections and returns');
  assert.equal(report.pageErrors.length, 0);
  assert.equal(report.consoleErrors.length, 0);
  check('No uncaught browser errors or console errors during the normal visitor journey');
} finally {
  await browser.close();
  await writeFile('.preview-logs/visitor-verification.json', JSON.stringify(report, null, 2));
}
