import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {revealFixture} from './verification/reveal-fixture.mjs';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const gallery=await(await fetch(base+'/api/v1/gallery')).json();
const browser=await chromium.launch({channel:'chrome'});
await mkdir('.preview-logs/reveal-picker',{recursive:true});
try{
  for(const lang of ['en','ar'])for(const width of [1366,768,390,320]){
    const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<600});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));await revealFixture(page,gallery);
    await page.goto(base+'/'+lang+'/admin');await page.locator('.admin-thumbnail').first().click();
    const panel=page.locator('.artwork-reveal');assert.equal(await panel.locator('select').count(),0);
    await panel.locator('[data-reveal-family=ink]').click();await expect(panel.locator('.reveal-choices').getByRole('radio')).toHaveCount(3);
    await panel.locator('input[value=ink-drop]').check();await expect(panel.locator('.paper-preview')).toHaveAttribute('data-reveal-preset','ink-drop');
    await panel.locator('input[value=ink-drop]').focus();await page.keyboard.press('ArrowDown');
    await expect(panel.locator('input[value=capillary-ink]')).toBeChecked();
    await expect(panel.locator('.paper-preview')).toHaveAttribute('data-reveal-preset','capillary-ink');
    if(width>=1100){
      // The preview is sticky: compare the two columns from the top of the page, not wherever a click scrolled to.
      await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);
      const image=await panel.locator('.reveal-stage').boundingBox(),controls=await panel.locator('.reveal-controls').boundingBox();
      assert(Math.abs(image.y-controls.y)<35);assert(image.x+image.width<=controls.x||controls.x+controls.width<=image.x);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const checked=panel.locator('.reveal-choice:has(input:checked)');
    assert.notEqual(await checked.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
    await panel.screenshot({path:`.preview-logs/reveal-picker/${lang}-${width}.png`});
    assert.deepEqual(errors,[]);await page.close();console.log(`PASS themed tray, keyboard, layout ${lang} ${width}px`);
  }
}finally{await browser.close();}
