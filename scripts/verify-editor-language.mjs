import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {revealFixture} from './verification/reveal-fixture.mjs';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const gallery=await(await fetch(base+'/api/v1/gallery')).json();
const browser=await chromium.launch({channel:'chrome'});
try {
  for(const lang of ['en','ar'])for(const width of [1366,390,320]){
    const page=await browser.newPage({viewport:{width,height:width<600?844:900},reducedMotion:'reduce'});
    await revealFixture(page,gallery);let nativePrompts=0;
    page.on('dialog',async dialog=>{nativePrompts++;await dialog.dismiss();});
    const copy=lang==='en'?{title:'Title',keep:'Keep editing',discard:'Discard and leave'}:{title:'العنوان · إنجليزي',keep:'متابعة التعديل',discard:'تجاهل ومغادرة'};
    await page.goto(base+'/'+lang+'/admin');await page.locator('.admin-thumbnail').first().click();
    const link=page.locator('.sidebar-bottom .language-switch');assert(await link.isVisible());
    assert((await link.boundingBox()).height>=44||width>600);
    await page.getByLabel(copy.title,{exact:true}).fill('Unsaved language test');
    await link.click();await page.locator('.leave-draft').waitFor();
    await page.getByRole('button',{name:copy.keep,exact:true}).click();
    assert.equal(await page.getByLabel(copy.title,{exact:true}).inputValue(),'Unsaved language test');
    await link.click();await page.locator('.leave-draft').waitFor();
    await page.getByRole('button',{name:copy.discard,exact:true}).click();
    const other=lang==='en'?'ar':'en';await page.waitForURL(new RegExp('/'+other+'/admin/works/'));
    // The same painting opens in the other language, as last saved: the discarded title is gone.
    const otherTitle=page.getByLabel(other==='en'?'Title':'العنوان · إنجليزي',{exact:true});
    await otherTitle.waitFor();assert.notEqual(await otherTitle.inputValue(),'Unsaved language test');
    assert.equal(nativePrompts,0,'Confirmed language changes must not ask twice');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.close();console.log(`PASS editor language visibility and draft guard ${lang} ${width}px`);
  }
} finally {await browser.close();}
