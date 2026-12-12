import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { recoveryFixture } from './verification/artwork-recovery-fixture.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base+'/api/v1/gallery')).json();
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const lang of ['en','ar']) for (const width of [1366,390]) {
    const context = await browser.newContext({viewport:{width,height:width<500?844:900},hasTouch:width<500,reducedMotion:'reduce'});
    const page = await context.newPage();
    const state = await recoveryFixture(page,gallery);
    const t = lang==='ar' ? {
      title:'العنوان · إنجليزي', keep:'متابعة التعديل', discard:'تجاهل ومغادرة', retry:'إعادة محاولة رفع الصورة',
    } : {title:'Title',keep:'Keep editing',discard:'Discard and leave',retry:'Retry image upload'};
    const button = name => page.getByRole('button',{name,exact:true});
    const open = async () => {
      await page.locator('.admin-thumbnail').first().click();
      await page.getByLabel(t.title,{exact:true}).fill('Protected history draft');
    };
    await page.goto(base+'/'+lang+'/catalog');
    await page.locator('.artist-entry a').click();
    await page.locator('.admin-thumbnail').first().click();
    // A painting has its own address: Back from an untouched one returns to the collection, then to the catalog.
    await page.waitForURL(new RegExp('/'+lang+'/admin/works/'));
    await page.evaluate(() => history.back());
    await page.waitForURL(base+'/'+lang+'/admin');
    await page.evaluate(() => history.back());
    await page.waitForURL(base+'/'+lang+'/catalog');
    assert.equal(await page.locator('.leave-draft').count(),0);
    await page.evaluate(() => history.forward());
    await page.waitForURL(base+'/'+lang+'/admin');
    await open();
    await page.locator('input[type=file]').setInputFiles('assets/studies/rose-study.png');
    await button(t.retry).waitFor();
    const entries = await page.evaluate(() => history.length);
    await page.evaluate(() => history.back());
    await page.locator('.leave-draft').waitFor();
    // While she decides, the painting keeps its own address.
    const editing = new RegExp('/'+lang+'/admin/works/');
    assert.match(new URL(page.url()).pathname, editing);
    await page.evaluate(() => history.back());
    await page.waitForURL(editing);
    assert.equal(await page.locator('.leave-draft').count(),1);
    await button(t.keep).click();
    assert.equal(await page.getByLabel(t.title,{exact:true}).inputValue(),'Protected history draft');
    assert.equal(await page.evaluate(() => history.length),entries,'Cancellation adds no history entries');
    await button(t.retry).click();
    await page.locator('.editor-media .form-error').waitFor();
    assert.equal(state.tickets,2,'The selected file remains available after cancelled navigation');
    await page.evaluate(() => history.back());
    await page.locator('.leave-draft').waitFor();
    await button(t.discard).click();
    await page.waitForURL(base+'/'+lang+'/admin');
    await page.locator('.admin-thumbnail').first().waitFor();
    // Forward reopens the painting as saved: the discarded changes must not return.
    await page.evaluate(() => history.forward());
    await page.waitForURL(editing);
    const reopened = page.getByLabel(t.title,{exact:true});
    await reopened.waitFor();
    assert.notEqual(await reopened.inputValue(),'Protected history draft','A discarded draft must not return');
    assert.equal(await page.locator('.leave-draft').count(),0);
    // Forward with unsaved changes: from the painting to her gallery and Back, then edit and press Forward.
    await page.locator('.sidebar-bottom > a:not(.language-switch)').click();
    await page.waitForURL(base+'/'+lang);
    await page.evaluate(() => history.back());
    await page.waitForURL(editing);
    await page.getByLabel(t.title,{exact:true}).fill('Protected history draft');
    await page.evaluate(() => history.forward());
    await page.locator('.leave-draft').waitFor();
    assert.match(new URL(page.url()).pathname, editing);
    await button(t.keep).click();
    assert.equal(await page.getByLabel(t.title,{exact:true}).inputValue(),'Protected history draft');
    await page.evaluate(() => history.forward());
    await page.locator('.leave-draft').waitFor();
    await button(t.discard).click();
    await page.waitForURL(base+'/'+lang);
    console.log('PASS Back and Forward, keep, discard, unchanged history length',lang,width);
    await context.close();
  }
} finally { await browser.close(); }
