import assert from 'node:assert/strict';

export async function measureVisitorTour({ page, base, report, check }) {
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
}
