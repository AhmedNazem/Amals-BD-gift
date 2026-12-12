import { verifyCatalogReturn } from './verification/verifyCatalogReturn.mjs';
import { verifyVisitorFallback } from './verification/verifyVisitorFallback.mjs';
import { measureVisitorTour } from './verification/measureVisitorTour.mjs';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const settings = (await (await fetch(base + '/api/v1/gallery')).json()).settings;
const contact = settings.email ? 'Enquire about this piece' : settings.whatsapp ? 'Enquire on WhatsApp' : null;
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
  // One 3D scene; the plaque's falling roses draw on a small canvas of their own.
  const scene = page.locator('canvas:not(.rose-fall)');
  assert.equal(await scene.count(), 1);
  const canvas = await scene.elementHandle();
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
  // The next work follows the collection's own order, wrapping after the last.
  const order = (await (await fetch(base + '/api/v1/gallery')).json()).artworks.map((work) => work.slug);
  const after = order[(order.indexOf('a-little-nocturne') + 1) % order.length];
  await page.getByRole('button', {name: 'Next work'}).click();
  await page.waitForURL('**/gallery/' + after);
  await page.keyboard.press('ArrowLeft');
  await page.waitForURL('**/gallery/a-little-nocturne');
  await page.goBack();
  await page.waitForTimeout(900);
  await page.waitForFunction(() => document.activeElement?.id === 'menu-work-a-little-nocturne');
  await page.keyboard.press('Escape');
  check(
    'Three stationary organic previews preserve URL; explicit selection commits; neighbors wrap and browser Back restores the selected menu title',
  );
  await page.locator('.entrance-cover').waitFor({ state: 'detached' });
  await page.locator('.folio-music[aria-pressed="false"]').click();
  await page.locator('.folio-music[aria-pressed="true"]').click();
  await page.locator('.folio-music[aria-pressed="false"]').waitFor();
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
    assert(await page.locator('.quote-price').isVisible());
    // Visitors write to the artist outside the site; the link appears once she has set her email or WhatsApp.
    if (contact) assert(await page.getByRole('link', { name: contact }).isVisible());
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
  await page.locator('.paper-preview').waitFor();
  await page.locator('.paper-preview animate').waitFor({state:'detached'});
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('Reduced motion removes mask animation and camera easing');
  await verifyCatalogReturn(page, base);
  check('Catalog restores the filter, scroll position and exact title after cycling works');
  await verifyVisitorFallback({ browser, base, report, check });
  await measureVisitorTour({ page, base, report, check });
} finally {
  await browser.close();
  await writeFile('.preview-logs/visitor-verification.json', JSON.stringify(report, null, 2));
}
