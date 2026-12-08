import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base = 'http://127.0.0.1:' + (process.env.REVEAL_REVIEW_PORT || 3050);
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir('.preview-logs/reveal-studies', { recursive: true });
const report = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: width > 800 ? 1900 : 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(base);
    await page.waitForFunction(() => window.revealReview?.ready);
    assert.equal(await page.locator('.study').count(), 4);
    assert.equal(await page.evaluate(() => window.revealReview.progress), 1);
    for (const index of [0, 1, 2]) {
      await page.locator(`[data-art="${index}"]`).click();
      await page.waitForFunction(value => window.revealReview.ready && window.revealReview.artwork === value, index);
      await page.evaluate(() => window.revealReview.seek(.48));
      assert.equal(await page.locator(`[data-art="${index}"]`).getAttribute('aria-pressed'), 'true');
      const expected = [1, 2 / 3, 1.5][index];
      const ratios = await page.locator('canvas').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width / node.getBoundingClientRect().height));
      ratios.forEach(ratio => assert(Math.abs(ratio - expected) < .01));
      if (width === 1440) {
        const coverage = [];
        for (const progress of [.25, .5, .75, 1]) {
          coverage.push(await page.evaluate(value => {
            window.revealReview.seek(value);
            return [...document.querySelectorAll('canvas')].map(canvas => {
              const gl = canvas.getContext('webgl'), pixels = new Uint8Array(canvas.width * canvas.height * 4);
              gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
              let visible = 0;
              for (let pixel = 3; pixel < pixels.length; pixel += 4) if (pixels[pixel] > 127) visible++;
              return visible / (canvas.width * canvas.height);
            });
          }, progress));
        }
        coverage[3].forEach(value => assert(value > .85, 'The complete composition retains only the deckled edge'));
        for (let step = 1; step < coverage.length; step++) coverage[step].forEach((value, preset) => {
          assert(value >= coverage[step - 1][preset] - .01, 'The painting expands toward its settled state');
        });
        report.push({ artwork: index, coverage });
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    await page.locator('#compare').check();
    await page.waitForFunction(() => document.querySelectorAll('.reference').length === 4);
    await page.evaluate(() => window.revealReview.seek(.45));
    assert(await page.locator('.reference').first().isVisible());
    await page.locator('#compare').uncheck();
    await page.locator('[data-pick="rose"]').click();
    await page.reload(); await page.waitForFunction(() => window.revealReview?.ready);
    assert.equal(await page.locator('[data-pick="rose"]').getAttribute('aria-pressed'), 'true');
    await page.locator('#timeline').focus(); await page.keyboard.press('Home');
    assert.equal(await page.evaluate(() => window.revealReview.progress), 0);
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => window.revealReview.progress), 1);
    await page.evaluate(() => window.revealReview.seek(.45));
    await page.screenshot({ path: `.preview-logs/reveal-studies/layout-${width}.png`, fullPage: true });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.getByRole('button', { name: 'Replay all', exact: true }).click();
    await page.waitForFunction(() => window.revealReview.progress > .05 && window.revealReview.progress < 1);
    await page.locator('#pause').click();
    const paused = await page.evaluate(() => window.revealReview.progress);
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => window.revealReview.progress), paused);
    await page.locator('#duration').selectOption('3.4');
    await page.waitForFunction(() => window.revealReview.progress === 1);
    assert.equal(await page.locator('#pause').textContent(), 'Play');
    assert.deepEqual(errors, []);
    report.push({ width, checks: 'composition ratios, coverage, overflow, comparison, shortlist reload, keyboard seek, reduced motion, pause and finish', errors });
    console.log('PASS motion study review ' + width + 'px');
    await page.close();
  }
  const fallback = await browser.newPage({ reducedMotion: 'reduce' });
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) { return type === 'webgl' ? null : original.call(this, type, ...args); };
  });
  await fallback.goto(base); await fallback.waitForFunction(() => window.revealReview?.ready);
  assert.equal(await fallback.locator('.candidate > img').count(), 4);
  await fallback.locator('[data-art="1"]').click();
  await fallback.waitForFunction(() => window.revealReview.ready && window.revealReview.artwork === 1);
  assert((await fallback.locator('.candidate > img').first().getAttribute('src')).includes('a-rose-in-the-quiet'));
  await fallback.close(); console.log('PASS static fallback and artwork replacement');
} finally {
  await writeFile('.preview-logs/reveal-studies/verification.json', JSON.stringify(report, null, 2));
  await browser.close();
}
