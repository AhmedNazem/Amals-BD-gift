import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:'+(process.env.REVEAL_REVIEW_PORT||3050);
const browser=await chromium.launch({channel:'chrome'});
await mkdir('.preview-logs/review-intro',{recursive:true});
try {
  for(const lang of ['en','ar'])for(const width of [1440,768,390,320]){
    const page=await browser.newPage({viewport:{width,height:width<600?844:1000},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/?lang='+lang);await page.waitForFunction(()=>window.revealReview?.ready);
    const intro=page.locator('.intro-motion');assert(await intro.isVisible());
    for(const phase of [.18,.48,1]){
      await intro.locator(`[data-phase="${phase}"]`).click();
      assert.equal(await page.evaluate(()=>window.revealReview.progress),phase);
      assert.equal(await intro.locator('[aria-pressed=true]').getAttribute('data-phase'),String(phase));
      const hero=await intro.locator('feFuncA').getAttribute('intercept');
      assert.equal(hero,await page.locator('.candidate').first().locator('feFuncA').getAttribute('intercept'));
    }
    for(const [index,ratio] of [[0,1],[1,2/3],[2,1.5]]){
      await page.evaluate(value=>window.revealReview.changeArtwork(value),index);
      const box=await intro.locator('.intro-art svg').boundingBox();assert(Math.abs(box.width/box.height-ratio)<.02);
    }
    const ids=await page.locator('[id]').evaluateAll(nodes=>nodes.map(node=>node.id));
    assert.equal(new Set(ids).size,ids.length,'The miniature must not share SVG mask IDs with the previews');
    assert.equal(await page.locator('.intro-sheen').evaluate(node=>getComputedStyle(node).animationName),'none');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await page.locator('.study-note').first().getAttribute('open'),null);
    await page.locator('.study-note > summary').first().click();assert(await page.locator('.study-note p').first().isVisible());
    await page.locator('.study-note > summary').first().click();
    await page.locator('.review-guide > summary').focus();await page.keyboard.press('Space');
    assert(await page.locator('.review-footer').isVisible());await page.keyboard.press('Space');
    if(width===1440&&lang==='ar'){
      const title=await page.locator('h1').boundingBox(),frame=await intro.boundingBox();assert(frame.x+frame.width<title.x);
      await page.screenshot({path:'.preview-logs/review-intro/ar-desktop.png',fullPage:true});
    }
    await page.locator('.introduction').screenshot({path:`.preview-logs/review-intro/${lang}-${width}.png`});
    assert.deepEqual(errors,[]);await page.close();console.log(`PASS intro frame, phase controls, reduced motion and layout ${lang} ${width}px`);
  }
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.goto(base);await page.waitForFunction(()=>window.revealReview?.ready);
  const frame=page.locator('.intro-frame'),box=await frame.boundingBox();
  await page.mouse.move(box.x+box.width*.8,box.y+box.height*.25);
  await page.waitForFunction(()=>parseFloat(document.querySelector('.intro-motion').style.getPropertyValue('--tilt-y'))>0);
  await page.mouse.move(1,1);
  assert.equal(await page.locator('.intro-motion').evaluate(node=>node.style.getPropertyValue('--tilt-y')),'0deg');
  await page.close();console.log('PASS subtle pointer tilt and reset');
}finally{await browser.close();}
