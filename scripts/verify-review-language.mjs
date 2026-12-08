import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:'+(process.env.REVEAL_REVIEW_PORT||3050);
const browser=await chromium.launch({channel:'chrome'});
await mkdir('.preview-logs/review-language',{recursive:true});
try {
  for(const width of [1440,768,390,320]){
    const page=await browser.newPage({viewport:{width,height:width<600?844:1100},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/?library=v1');await page.waitForFunction(()=>window.revealReview?.ready);
    const toggle=page.locator('#language-switch');assert.equal(await toggle.textContent(),'العربية');
    assert(await toggle.isVisible());assert((await toggle.boundingBox()).height>=44);
    await page.evaluate(async()=>{await window.revealReview.changeBatch(3);await window.revealReview.changeArtwork(1);window.revealReview.seek(.43);});
    await page.locator('#duration').selectOption('7.4');await page.locator('#compare').check();
    await page.evaluate(()=>window.revealReview.seek(.43));
    await page.locator('[data-pick]').first().click();
    const shortlisted=await page.locator('[data-pick][aria-pressed=true]').first().getAttribute('data-pick');
    await toggle.click();await page.waitForFunction(()=>window.revealReview?.ready&&document.documentElement.lang==='ar');
    assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
    assert.equal(await toggle.textContent(),'English');assert(await toggle.isVisible());
    assert.deepEqual(await page.evaluate(()=>[window.revealReview.batch,window.revealReview.artwork]),[3,1]);
    assert(Math.abs(await page.evaluate(()=>window.revealReview.progress)-.43)<.001);
    assert.equal(await page.locator('#duration').inputValue(),'7.4');assert(await page.locator('#compare').isChecked());
    assert.equal(await page.locator(`[data-pick="${shortlisted}"]`).getAttribute('aria-pressed'),'true');
    const headings=await page.locator('.study h2').allTextContents();assert(headings.every(value=>/[\u0600-\u06ff]/.test(value)));
    assert((await page.locator('#status').textContent()).includes('الحركة'));
    await page.locator('#batch').selectOption('5');await page.waitForFunction(()=>window.revealReview.ready&&window.revealReview.batch===5);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.screenshot({path:`.preview-logs/review-language/ar-${width}.png`,fullPage:true});
    await toggle.click();await page.waitForFunction(()=>window.revealReview?.ready&&document.documentElement.lang==='en');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    assert.equal(await page.evaluate(()=>window.revealReview.batch),5);
    assert.deepEqual(errors,[]);await page.close();console.log('PASS review language, RTL, state and layout '+width+'px');
  }
} finally {await browser.close();}
