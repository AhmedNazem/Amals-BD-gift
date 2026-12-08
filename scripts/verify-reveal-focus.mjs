import {revealPicker} from './verification/reveal-picker.mjs';
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {revealFixture} from './verification/reveal-fixture.mjs';
import {focusRaster} from './verification/focus-raster.mjs';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const gallery=await(await fetch(base+'/api/v1/gallery')).json();
const browser=await chromium.launch({channel:'chrome'});
await mkdir('.preview-logs/reveal-focus',{recursive:true});
const words={en:{choose:'Set focal point',x:'From left (%)',y:'From top (%)',reset:'Reset to default',close:'Close editor',save:'Save draft',discard:'Discard and leave'},
 ar:{choose:'اختيار نقطة البدء',x:'من اليسار (%)',y:'من الأعلى (%)',reset:'إعادة للوضع الافتراضي',close:'إغلاق المحرر',save:'احفظي المسودة',discard:'تجاهل ومغادرة'}};
try{
  for(const lang of ['en','ar'])for(const width of [1366,768,390,320]){
    const page=await browser.newPage({viewport:{width,height:width<600?844:1000},hasTouch:width<600});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    const state=await revealFixture(page,gallery),t=words[lang];
    const button=name=>page.getByRole('button',{name,exact:true}),panel=page.locator('.artwork-reveal');
    await page.goto(base+'/'+lang+'/admin');
    for(const index of lang==='en'&&width===1366?[0,1,2]:[0]){
      await page.locator('.admin-thumbnail').nth(index).click();await revealPicker(panel).selectOption('ink-drop');
      await button(t.choose).click();const surface=panel.locator('.reveal-focus-surface');await surface.waitFor();
      assert.equal(await panel.locator('animate').count(),0);
      const box=await surface.boundingBox();
      if(width<600)await page.touchscreen.tap(box.x+box.width*.2,box.y+box.height*.7);
      else await surface.click({position:{x:box.width*.2,y:box.height*.7}});
      await expect.poll(async()=>Math.abs(Number(await page.getByLabel(t.x,{exact:true}).inputValue())-20)).toBeLessThan(1);
      await expect.poll(async()=>Math.abs(Number(await page.getByLabel(t.y,{exact:true}).inputValue())-70)).toBeLessThan(1);
      const pickedX=Number(await page.getByLabel(t.x,{exact:true}).inputValue()),pickedY=Number(await page.getByLabel(t.y,{exact:true}).inputValue());
      await surface.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Shift+ArrowUp');
      await expect(page.getByLabel(t.x,{exact:true})).toHaveValue(String(Number((pickedX+1).toFixed(1))));
      await expect(page.getByLabel(t.y,{exact:true})).toHaveValue(String(Number((pickedY-10).toFixed(1))));
      await page.keyboard.press('Home');await expect(page.getByLabel(t.x,{exact:true})).toHaveValue('50');
      await page.getByLabel(t.x,{exact:true}).fill('25.5');await page.getByLabel(t.x,{exact:true}).press('Enter');
      await expect(page.getByLabel(t.y,{exact:true})).toHaveValue('47');
      await surface.focus();await page.keyboard.press('Escape');
      await page.waitForFunction(()=>!document.querySelector('.reveal-focus-surface'));
      await page.waitForFunction(()=>{try{return Number.isFinite(document.querySelector('.artwork-reveal animate')?.getStartTime());}catch{return false;}});
      assert.equal(await panel.locator('filter').getAttribute('filterUnits'),'userSpaceOnUse');
      assert.equal(await panel.locator('[data-focus-map] > svg').count(),4);
      const early=await focusRaster(page,.24);assert(early.target>.4);assert(early.target>early.opposite+.3);
      const nearlyDone=await focusRaster(page,.92);assert(nearlyDone.coverage>.85);
      if(lang==='en'&&width===1366&&index===0){
        for(const [x,y] of [[5,95],[95,5]]){
          await page.getByLabel(t.x,{exact:true}).fill(String(x));await page.getByLabel(t.x,{exact:true}).press('Enter');
          await page.getByLabel(t.y,{exact:true}).fill(String(y));await page.getByLabel(t.y,{exact:true}).press('Enter');
          await page.waitForFunction(()=>{try{return Number.isFinite(document.querySelector('.artwork-reveal animate')?.getStartTime());}catch{return false;}});
          assert((await focusRaster(page,.92)).coverage>.85,'Extreme points must still cover the whole painting');
        }
        await page.getByLabel(t.x,{exact:true}).fill('25.5');await page.getByLabel(t.x,{exact:true}).press('Enter');
        await page.getByLabel(t.y,{exact:true}).fill('47');await page.getByLabel(t.y,{exact:true}).press('Enter');
      }
      if(width===1366||width===390)await panel.screenshot({path:`.preview-logs/reveal-focus/${lang}-${width}-${index}.png`});
      if(index===0){
        await button(t.save).click();await page.locator('.artwork-list').waitFor();assert.deepEqual(state.saved.revealFocus,{x:.255,y:.47});
        await page.reload();await page.locator('.admin-thumbnail').nth(index).click();
        await expect(page.getByLabel(t.x,{exact:true})).toHaveValue('25.5');
        await button(t.reset).click();await button(t.save).click();await page.locator('.artwork-list').waitFor();
        assert.equal(state.saved.revealFocus,null);
      }else{
        await button(t.close).click();await page.locator('.leave-draft').waitFor();await button(t.discard).click();
      }
    }
    await page.locator('.admin-thumbnail').first().click();await revealPicker(panel).selectOption('waterline');
    assert.equal(await page.locator('.reveal-focus-toggle').count(),0);
    assert(await page.locator('.reveal-focus-unavailable').isVisible());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);await page.close();console.log(`PASS focal point, tap, keyboard, ratios, raster coverage and save ${lang} ${width}px`);
  }
  const page=await browser.newPage({reducedMotion:'reduce'});
  const seeded={...gallery,artworks:gallery.artworks.map((art,index)=>index===0?{...art,revealPreset:'silhouette-trace',revealFocus:null}:art)};
  await revealFixture(page,seeded);await page.goto(base+'/en/admin');await page.locator('.admin-thumbnail').first().click();
  const x=page.getByLabel('From left (%)',{exact:true}),y=page.getByLabel('From top (%)',{exact:true});
  await x.focus();await page.keyboard.press('Tab');await page.keyboard.press('Tab');
  await page.getByRole('button',{name:'Close editor',exact:true}).click();assert.equal(await page.locator('.leave-draft').count(),0);
  await page.locator('.admin-thumbnail').first().click();await x.fill('1');
  const dialogPromise=page.waitForEvent('dialog',{timeout:5000}),reload=page.reload({timeout:5000}).catch(()=>{});
  const dialog=await dialogPromise;assert.equal(dialog.type(),'beforeunload');await dialog.dismiss();await reload;
  assert.equal(await x.inputValue(),'1');await y.fill('40');await y.press('Enter');
  assert.equal(await x.inputValue(),'1');assert.equal(await x.getAttribute('aria-invalid'),'true');
  await page.getByRole('button',{name:'Reset to default',exact:true}).click();await expect(x).toHaveValue('47.3');
  await page.getByRole('button',{name:'Close editor',exact:true}).click();assert.equal(await page.locator('.leave-draft').count(),0);
  await page.close();console.log('PASS default precision, pending numeric edits, native reload and reset');
}finally{await browser.close();}
