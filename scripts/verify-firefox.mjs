import { firefox, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await firefox.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const report = {
  browser: browser.version(),
  mode: 'Firefox desktop on Windows, headless. Not iPhone Safari.',
  webgl: false,
  checks: [],
  errors: [],
};
page.on('pageerror', (e) => report.errors.push(e.message));
try {
  await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  report.webgl = (await page.locator('canvas').count()) > 0;
  if (report.webgl) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('button', { name: /02.*The way leaves listen/ }).hover();
    await page.waitForTimeout(850);
    await page.getByRole('button', { name: 'Open this work', exact: true }).click();
    await page.getByRole('heading', { name: 'The way leaves listen', exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(750);
    assert.equal(await page.getByRole('dialog').count(), 0);
    report.checks.push('WebGL room, organic preview, artwork selection, Escape and return');
  } else {
    assert.equal(await page.locator('.catalog-work').count(), 3);
    report.checks.push('WebGL fallback renders full collection');
  }
  await page.goto('http://127.0.0.1:3000/catalog');
  assert.equal(await page.locator('.catalog-work').count(), 3);
  await page.locator('.catalog-work').first().getByRole('link').first().click();
  await expect(page).toHaveURL(/\/gallery\/a-rose-in-the-quiet$/);
  await page.getByRole('heading', { name: 'A rose in the quiet', exact: true }).waitFor();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  assert.equal(report.errors.length, 0);
  report.checks.push('Catalog, deep link, full artwork, English labels and no uncaught page errors');
  console.log('PASS Firefox desktop gallery, catalog, direct artwork checks.');
} finally {
  await browser.close();
  await writeFile('.preview-logs/firefox-verification.json', JSON.stringify(report, null, 2));
}
