import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = {
  browser: 'Windows Chrome touch emulation, 390 × 844 at DPR 2. Not a physical phone.',
  checks: [],
};
const check = (name) => {
  report.checks.push(name);
  console.log('PASS ' + name);
};
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(base + '/?room=gallery', { waitUntil: 'networkidle' });
  await page.locator('.entrance-cover').waitFor({ state: 'detached' });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y: 650 }] });
  // A quick swipe in a few steps, as a finger moves. One 190 px jump leaves Chrome's tap recogniser holding the
  // gesture, so the next tap anywhere only clears it and never becomes a click.
  for (let i = 1; i <= 6; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 310 - (190 * i) / 6, y: 650 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.locator('#approach-the-way-leaves-listen').waitFor();
  check('Dragging moves along the wall to the next painting');
  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  const url = page.url();
  // A person taps a title once the menu has opened, not while it is still unfolding.
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: /A little nocturne/ }).tap();
  await page.waitForTimeout(900);
  assert.equal(page.url(), url);
  assert.equal(await page.locator('.preview-label h2').innerText(), 'A little nocturne');
  await page.getByRole('button', { name: 'Open this work', exact: true }).tap();
  await page.waitForTimeout(800);
  assert(page.url().endsWith('/gallery/a-little-nocturne'));
  check('Touch title previews without navigation; explicit Open commits the selected work');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 740 }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 190, y: 740 - i * 45 }],
    });
    await page.waitForTimeout(30);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(300);
  assert((await page.locator('.inspection').evaluate((el) => el.scrollTop)) > 0);
  check('Touch scrolling stays inside the detail sheet');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole('button', { name: 'Close painting' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Close painting' }).tap();
  await page.waitForTimeout(800);
  await page.waitForFunction(() => document.activeElement?.id === 'menu-work-a-little-nocturne');
  check('Rotation during inspection keeps Close reachable and restores the menu control');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '.preview-logs/touch-controls-390.png' });
  await page.goto(base + '/?work=a-rose-in-the-quiet', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Close painting' }).waitFor();
  await page.getByRole('button', { name: 'Close painting' }).tap();
  await page.waitForTimeout(1100);
  assert.equal(await page.getByRole('dialog').count(), 0);
  check('Cold 3D artwork query closes once without reopening itself');
  await page.goto(base + '/gallery/the-way-leaves-listen');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await context.close();
  const stalled = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const slow = await stalled.newPage();
  await slow.route('**/api/v1/media/*/texture', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 14500));
    await route.continue().catch(() => {});
  });
  await slow.goto(base + '/');
  await slow
    .getByText('The room is taking a little longer. Browse the collection while it prepares.', {
      exact: true,
    })
    .waitFor({ timeout: 22000 });
  assert.equal(await slow.locator('.catalog-work').count(), 3);
  assert(await slow.getByRole('button', { name: 'Retry 3D', exact: true }).isVisible());
  await stalled.close();
  check('A texture stall beyond the loading deadline keeps the full catalog with explicit status and Retry');
  const lostContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const lost = await lostContext.newPage();
  await lost.goto(base + '/', { waitUntil: 'networkidle' });
  await lost.locator('.entrance-cover').waitFor({ state: 'detached' });
  // The 3D scene's canvas; the plaque's falling roses draw on a small canvas of their own.
  await lost.locator('canvas:not(.rose-fall)').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    gl.getExtension('WEBGL_lose_context').loseContext();
  });
  await lost.getByRole('button', { name: 'Retry 3D', exact: true }).waitFor();
  assert.equal(await lost.locator('.catalog-work').count(), 3);
  await lost.getByRole('button', { name: 'Retry 3D', exact: true }).click();
  await lost.locator('canvas:not(.rose-fall)').waitFor();
  await lost.locator('.entrance-cover').waitFor({ state: 'detached' });
  await lostContext.close();
  check('Context loss recovers to catalog and Retry creates a usable scene');
} finally {
  await browser.close();
  await writeFile('.preview-logs/touch-verification.json', JSON.stringify(report, null, 2));
}
