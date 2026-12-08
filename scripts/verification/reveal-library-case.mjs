import assert from 'node:assert/strict';
import { revealFixture } from './reveal-fixture.mjs';
import { revealPresetIds, revealFamilies } from '@amal/shared/reveal-presets';

export async function verifyLibraryCase({ browser, base, gallery, lang, width, capture }) {
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 844 : 1000 }, hasTouch: width < 600 });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const state = await revealFixture(page, gallery);
  const panel = page.locator('.artwork-reveal'), picker = panel.getByRole('combobox');
  const copy = lang === 'ar' ? { close:'إغلاق المحرر', discard:'تجاهل ومغادرة', save:'احفظي المسودة', replay:'إعادة الظهور' }
    : { close:'Close editor', discard:'Discard and leave', save:'Save draft', replay:'Replay reveal' };
  const button = name => page.getByRole('button', { name, exact:true });
  const full = lang === 'en' && width === 1366;
  const ids = full || width === 390 ? revealPresetIds : ['ink-drop','rose-unfurl','tidal-wash','portrait-halo','dry-brush','constellation'];
  await page.goto(base + '/' + lang + '/admin');
  for (const index of full ? [0,1,2] : [0]) {
    await page.locator('.admin-thumbnail').nth(index).click();
    assert.equal(await picker.locator('option').count(), 27);
    for (const id of ids) {
      await picker.selectOption(id);
      await page.waitForFunction(expected => {
        const svg = document.querySelector('.artwork-reveal .paper-preview');
        if (svg?.getAttribute('data-reveal-preset') !== expected) return false;
        try { return Number.isFinite(svg.querySelector('animate')?.getStartTime()); } catch { return false; }
      }, id);
      const svg = panel.locator('.paper-preview');
      await svg.evaluate(node => {
        const animation = node.querySelector('animate'); node.pauseAnimations();
        node.setCurrentTime(animation.getStartTime() + Number.parseFloat(animation.getAttribute('dur')) * .46);
      });
      const box = await svg.boundingBox(), image = gallery.artworks[index].image;
      assert(Math.abs(box.width / box.height - image.width / image.height) < .02);
      if (full && capture) await svg.screenshot({ path:`.preview-logs/reveal-library/${index}-${id}.png` });
      await svg.evaluate(node => { const animation = node.querySelector('animate'); node.setCurrentTime(animation.getStartTime() + Number.parseFloat(animation.getAttribute('dur')) + .1); });
      await page.waitForFunction(() => !document.querySelector('.artwork-reveal animate'));
      assert.equal(await panel.locator('.paper-art').getAttribute('mask'), null);
    }
    await panel.locator('.reveal-library > summary').click();
    assert.equal(await panel.locator('.reveal-choice').count(), 24);
    for (const family of revealFamilies) {
      await panel.locator('.reveal-families button').filter({ hasText: new RegExp(lang === 'en'
        ? {ink:'Ink',botanical:'Flowers',water:'Water',portrait:'Figures',gesture:'Strokes',light:'Light'}[family]
        : {ink:'الحبر',botanical:'الزهور',water:'الماء',portrait:'الملامح',gesture:'المسحات',light:'الضوء'}[family]) }).click();
      assert(await panel.locator('.reveal-choice').count() > 0);
    }
    await panel.locator('.reveal-choice').first().click();
    assert.equal(await panel.locator('.reveal-choice[aria-pressed=true]').count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    if (capture && index === 0) await panel.screenshot({path:`.preview-logs/reveal-library/picker-${lang}-${width}.png`});
    await button(copy.close).click(); await page.locator('.leave-draft').waitFor();
    await button(copy.discard).click(); await page.locator('.artwork-list').waitFor();
  }
  await page.locator('.admin-thumbnail').first().click(); await picker.selectOption('lantern-glow');
  await page.emulateMedia({ reducedMotion:'reduce' }); await button(copy.replay).click();
  await page.waitForFunction(() => !document.querySelector('.artwork-reveal animate'));
  await button(copy.save).click(); await page.locator('.artwork-list').waitFor();
  assert.equal(state.saved.revealPreset, 'lantern-glow'); assert.equal(state.saved.revealVersion, 1);
  await page.reload(); await page.locator('.admin-thumbnail').first().click();
  assert.equal(await picker.inputValue(), 'lantern-glow');
  await picker.selectOption('classic:rose'); await button(copy.save).click(); await page.locator('.artwork-list').waitFor();
  assert.equal(state.saved.revealPreset, null);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`PASS reveal library, picker, save/reload, classic reset and reduced motion ${lang} ${width}px`);
}
