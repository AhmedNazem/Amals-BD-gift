import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const base = 'http://127.0.0.1:' + (process.env.REVEAL_REVIEW_PORT || 3050);
const output = '.preview-logs/reveal-studies/frames';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1600 }, reducedMotion: 'reduce' });
  await page.goto(base); await page.waitForFunction(() => window.revealReview?.ready);
  await page.evaluate(() => window.revealReview.changeBatch(0));
  await page.addStyleTag({ content: '.masthead,.introduction,.review-controls,.review-footer,#status{display:none}main{padding:24px 3%}.artboard{height:235px}.studies{gap:22px}.study-description p{font-size:11px}.study-description button{display:none}.study-heading{margin-bottom:8px}.study-heading button{display:none}.study h2{font-size:24px}.study-description{padding-top:9px}.study-description p{max-width:none}' });
  await page.evaluate(() => window.revealReview.changeArtwork(1));
  await page.waitForFunction(() => window.revealReview.ready && window.revealReview.artwork === 1);
  for (let index = 0; index <= 54; index++) {
    await page.evaluate(value => window.revealReview.seek(value), index / 54);
    await page.locator('#studies').screenshot({ path: `${output}/${String(index).padStart(3, '0')}.png` });
  }
  await page.evaluate(() => window.revealReview.seek(.46));
  await page.locator('#studies').screenshot({ path: '.preview-logs/reveal-studies/contact-sheet.png' });
  console.log('Captured 55 deterministic animation frames.');
} finally { await browser.close(); }
