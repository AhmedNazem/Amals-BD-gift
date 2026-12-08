import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { revealPresetIds } from '../packages/shared/src/reveal-presets.js';
const base = 'http://127.0.0.1:' + (process.env.REVEAL_REVIEW_PORT || 3050);
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir('.preview-logs/reveal-studies', { recursive: true });
const report = [];
async function coverage(page, value) {
  return page.evaluate(async progress => {
    window.revealReview.seek(progress);
    window.coverageImages ||= {};
    return Promise.all([...document.querySelectorAll('.candidate svg')].map(async original => {
      const svg = original.cloneNode(true); svg.setAttribute('width', '180'); svg.setAttribute('height', '180');
      await Promise.all([...svg.querySelectorAll('image')].map(async node => {
        const url = node.getAttribute('href');
        window.coverageImages[url] ||= fetch(url).then(response => response.blob()).then(blob => new Promise(resolve => {
          const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(blob);
        }));
        node.setAttribute('href', await window.coverageImages[url]);
      }));
      const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type:'image/svg+xml;charset=utf-8' }));
      const image = new Image(); image.src = source; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 180;
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
      URL.revokeObjectURL(source); const pixels = context.getImageData(0, 0, 180, 180).data; let visible = 0;
      for (let index = 3; index < pixels.length; index += 4) if (pixels[index] > 127) visible++;
      return visible / (180 * 180);
    }));
  }, value);
}
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: width > 800 ? 1900 : 1000 }, reducedMotion: 'reduce' });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(base); await page.waitForFunction(() => window.revealReview?.ready);
    assert.equal(await page.evaluate(() => window.revealReview.progress), 1);
    const ids = await page.evaluate(() => window.revealReview.studies.map(study => study.id));
    assert.deepEqual([...ids].sort(), [...revealPresetIds].sort());
    assert.deepEqual(ids.slice(0, 4), ['ink-drop', 'rose-unfurl', 'tidal-wash', 'portrait-halo']);
    for (let batch = 0; batch < 6; batch++) {
      await page.locator('#batch').selectOption(String(batch));
      await page.waitForFunction(value => window.revealReview.ready && window.revealReview.batch === value, batch);
      assert.deepEqual(await page.locator('.study').evaluateAll(nodes => nodes.map(node => node.dataset.study)), ids.slice(batch * 4, batch * 4 + 4));
      assert.equal(await page.locator('.candidate svg').count(), 4); assert.equal(await page.locator('canvas').count(), 0);
      for (const index of width === 1440 ? [0, 1, 2] : [batch % 3]) {
        await page.evaluate(value => window.revealReview.changeArtwork(value), index);
        assert.equal(await page.locator(`[data-art="${index}"]`).getAttribute('aria-pressed'), 'true');
        const ratios = await page.locator('.candidate svg').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width / node.getBoundingClientRect().height));
        ratios.forEach(ratio => assert(Math.abs(ratio - [1, 2 / 3, 1.5][index]) < .01));
        if (width === 1440 && (process.env.REVEAL_REVIEW_FULL_COVERAGE === '1' || (batch === 0 && index < 2))) {
          const steps = [];
          for (const progress of [0, .3, .6, 1]) steps.push(await coverage(page, progress));
          steps[0].forEach(value => assert(value < .01)); steps[3].forEach(value => assert(value > .85));
          for (let step = 1; step < steps.length; step++) steps[step].forEach((value, preset) => assert(value >= steps[step - 1][preset] - .01));
          report.push({ batch, artwork: index, coverage: steps });
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      }
    }
    await page.evaluate(() => window.revealReview.changeBatch(0));
    await page.locator('#compare').check(); await page.evaluate(() => window.revealReview.seek(.45));
    assert(await page.locator('.reference').first().isVisible()); await page.locator('#compare').uncheck();
    await page.locator('[data-pick="rose-unfurl"]').click();
    await page.reload(); await page.waitForFunction(() => window.revealReview?.ready);
    assert.equal(await page.locator('[data-pick="rose-unfurl"]').getAttribute('aria-pressed'), 'true');
    await page.locator('#timeline').focus(); await page.keyboard.press('Home');
    assert.equal(await page.evaluate(() => window.revealReview.progress), 0); await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => window.revealReview.progress), 1);
    await page.evaluate(() => window.revealReview.seek(.45));
    await page.screenshot({ path: `.preview-logs/reveal-studies/layout-${width}.png`, fullPage: true });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.getByRole('button', { name: 'Replay all', exact: true }).click();
    await page.waitForFunction(() => window.revealReview.progress > .05 && window.revealReview.progress < 1);
    await page.locator('#pause').click(); const paused = await page.evaluate(() => window.revealReview.progress);
    await page.waitForTimeout(120); assert.equal(await page.evaluate(() => window.revealReview.progress), paused);
    await page.locator('#duration').selectOption('3.4'); await page.waitForFunction(() => window.revealReview.progress === 1);
    assert.equal(await page.evaluate(() => window.revealReview.playing), false);
    await page.evaluate(async () => {
      const review = window.revealReview;
      await Promise.all([review.changeBatch(4), review.changeArtwork(1), review.changeBatch(2), review.changeArtwork(2)]);
    });
    assert.deepEqual(await page.evaluate(() => [window.revealReview.batch, window.revealReview.artwork]), [2, 2]);
    assert.equal(await page.locator('.candidate svg').count(), 4); assert.deepEqual(errors, []);
    report.push({ width, checks: '24 studies, six groups, four SVG players, ratios, overflow, comparison, shortlist, seek, motion, pause, finish, racing selections', errors });
    console.log('PASS production reveal review ' + width + 'px'); await page.close();
  }
  const recovery = await browser.newPage({ reducedMotion: 'reduce' });
  await recovery.goto(base); await recovery.waitForFunction(() => window.revealReview?.ready);
  await recovery.route('**/leaf-veins-square.png', route => route.abort());
  await recovery.evaluate(() => window.revealReview.changeBatch(1));
  assert.equal(await recovery.evaluate(() => window.revealReview.batch), 0);
  assert((await recovery.locator('#status').textContent()).includes('could not load'));
  await recovery.unroute('**/leaf-veins-square.png'); await recovery.evaluate(() => window.revealReview.changeBatch(1));
  assert.equal(await recovery.evaluate(() => window.revealReview.batch), 1);
  for (const path of ['/shared/../.env', '/copy/../../packages/shared/package.json', '/shared/unknown.js']) {
    assert.equal((await recovery.request.get(base + path)).status(), 404);
  }
  await recovery.close(); report.push({ recovery: 'Failed map preserves prior group; retry succeeds; unknown/private paths return 404' });
  console.log('PASS failed-map recovery and isolated server routes');
} finally {
  await writeFile('.preview-logs/reveal-studies/verification.json', JSON.stringify(report, null, 2)); await browser.close();
}
