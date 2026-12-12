import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
try {
  let failing = true;
  await page.route('**/api/v1/media/*/texture', (route) => (failing ? route.abort() : route.continue()));
  await page.goto('http://127.0.0.1:3000/');
  await page.getByRole('button', { name: 'Retry 3D', exact: true }).waitFor();
  failing = false;
  await page.getByRole('button', { name: 'Retry 3D', exact: true }).click();
  await page.waitForTimeout(2000);
  assert.equal(await page.locator('canvas:not(.rose-fall)').count(), 1);
  assert.equal(await page.locator('.catalog-work').count(), 0);
  await writeFile(
    '.preview-logs/retry-verification.json',
    JSON.stringify(
      { checks: ['A transient texture failure recovers through Retry 3D without reloading the page'] },
      null,
      2,
    ),
  );
  console.log('PASS transient texture failure can be retried without a page reload.');
} finally {
  await browser.close();
}
