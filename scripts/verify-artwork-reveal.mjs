import {revealPicker} from './verification/reveal-picker.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { revealFixture } from './verification/reveal-fixture.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir('.preview-logs', { recursive: true });
const words = {
  en: { replay: 'Replay reveal', close: 'Close editor', save: 'Save draft', add: 'Add a work', keep: 'Keep editing', discard: 'Discard and leave' },
  ar: { replay: 'إعادة الظهور', close: 'إغلاق المحرر', save: 'احفظي المسودة', add: 'أضيفي عملاً', keep: 'متابعة التعديل', discard: 'تجاهل ومغادرة' },
};
try {
  for (const lang of ['en', 'ar']) for (const width of [1366, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: width < 500 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const state = await revealFixture(page, gallery), text = words[lang];
    const button = name => page.getByRole('button', { name, exact: true });
    const panel = page.locator('.artwork-reveal');
    // Edge-and-flow sliders sit beside it; this check is about the duration.
    const slider = panel.locator('.reveal-duration input[type=range]');
    await page.goto(base + '/' + lang + '/admin');
    await page.locator('.admin-thumbnail').first().click();
    assert.equal(await slider.inputValue(), '3.4');
    await button(text.replay).click();
    await button(text.close).click();
    assert.equal(await page.locator('.leave-draft').count(), 0, 'Replay alone must not dirty the draft');
    for (let index = 0; index < gallery.artworks.length; index++) {
      await page.locator('.admin-thumbnail').nth(index).click();
      const svg = panel.locator('.paper-preview');
      await svg.waitFor();
      const box = await svg.boundingBox(), image = gallery.artworks[index].image;
      assert(Math.abs(box.width / box.height - image.width / image.height) < .02, 'Native image ratio');
      await button(text.close).click();
    }
    await page.locator('.admin-thumbnail').first().click();
    for (const motif of ['rose', 'leaf', 'music']) {
      await revealPicker(panel).selectOption(`classic:${motif}`);
      assert.equal(await panel.locator('.paper-preview').getAttribute('data-motif'), motif);
      await panel.locator('animate').waitFor({ state: 'attached' });
      const before = await panel.locator('.paper-preview').elementHandle();
      await button(text.replay).click();
      assert.equal(await before.evaluate(node => node.isConnected), false, 'Replay creates a fresh animation');
    }
    await revealPicker(panel).selectOption('classic:leaf');
    await slider.focus(); await page.keyboard.press('End');
    assert.equal(await slider.inputValue(), '8');
    assert.equal(await panel.locator('animate').getAttribute('dur'), '8s');
    await button(text.close).click();
    await page.locator('.leave-draft').waitFor(); await button(text.keep).click();
    assert.equal(await slider.inputValue(), '8');
    await button(text.replay).focus(); await page.keyboard.press('Enter');
    assert(await button(text.replay).evaluate(node => node === document.activeElement));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await button(text.save).click(); await page.locator('.artwork-list').waitFor();
    assert.equal(state.saved.revealDuration, 8); assert.equal(state.saved.motif, 'leaf');
    await page.reload(); await page.locator('.admin-thumbnail').first().click();
    assert.equal(await slider.inputValue(), '8');
    assert.equal(await revealPicker(panel).inputValue(), 'classic:leaf');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button(text.replay).click();
    await page.waitForFunction(() => !document.querySelector('.artwork-reveal animate'));
    assert(await panel.locator('.reveal-motion-note').isVisible());
    await panel.screenshot({ path: `.preview-logs/reveal-${lang}-${width}.png` });
    await button(text.close).click();
    await button(text.add).click();
    assert(await panel.locator('.reveal-empty').isVisible());
    assert(await button(text.replay).isDisabled());
    assert.deepEqual(errors, []);
    console.log(`PASS reveal presets, timing, replay, ratios, draft reload, reduced motion and empty state ${lang} ${width}px`);
    await page.close();
  }
} finally { await browser.close(); }
