import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {recoveryFixture} from './verification/artwork-recovery-fixture.mjs';

const base=process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery=await (await fetch(base+'/api/v1/gallery')).json();
const copy={
 en:{title:'Title',close:'Close editor',keep:'Keep editing',discard:'Discard and leave',retry:'Retry image upload',save:'Save draft',signout:'Sign out'},
 ar:{title:'العنوان · إنجليزي',close:'إغلاق المحرر',keep:'متابعة التعديل',discard:'تجاهل ومغادرة',retry:'إعادة محاولة رفع الصورة',save:'احفظي المسودة',signout:'تسجيل الخروج'},
};
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const lang of ['en','ar'])for(const width of [1366,390]){
  const page=await browser.newPage({viewport:{width,height:width<500?844:900},hasTouch:width<500,reducedMotion:'reduce'});
  const state=await recoveryFixture(page,gallery),t=copy[lang];
  const button=name=>page.getByRole('button',{name,exact:true});
  const open=()=>page.locator('.admin-thumbnail').first().click();
  const title=()=>page.getByLabel(t.title,{exact:true});
  await page.goto(base+'/'+lang+'/admin');
  await open();await button(t.close).click();
  assert.equal(await page.locator('.leave-draft').count(),0);
  await open();await title().fill('Unsaved test title');
  await button(t.close).click();await page.locator('.leave-draft').waitFor();
  await page.keyboard.press('Escape');await page.locator('.leave-draft').waitFor({state:'detached'});
  assert.equal(await title().inputValue(),'Unsaved test title');
  await page.locator('.admin-sidebar > nav a').nth(1).click();
  await page.locator('.leave-draft').waitFor();await button(t.keep).click();
  assert.equal(new URL(page.url()).searchParams.get('tab'),null);
  await page.locator('.sidebar-bottom > a:not(.language-switch)').click();
  await page.locator('.leave-draft').waitFor();await button(t.keep).click();
  // Kept: she stays in the painting she was editing, which has its own address.
  assert.match(new URL(page.url()).pathname, /\/admin\/works\/[^/]+$/);
  const beforeUnload=new Promise(resolve=>page.once('dialog',async dialog=>{
    assert.equal(dialog.type(),'beforeunload');await dialog.dismiss();resolve();
  }));
  await Promise.all([beforeUnload,page.reload({timeout:5000}).catch(()=>{})]);
  assert.equal(await title().inputValue(),'Unsaved test title');
  const oldImage=await page.locator('.upload-surface img').getAttribute('src');
  await page.locator('input[type=file]').setInputFiles('assets/studies/rose-study.png');
  await button(t.retry).waitFor();assert.equal(state.tickets,1);
  // The chosen picture stays in view to retry, dimmed: until it uploads, the painting still has its old image.
  assert.match(await page.locator('.upload-surface img').getAttribute('src'),/^blob:/);
  assert.equal(await page.locator('.upload-surface img').getAttribute('class'),'pending');
  assert.notEqual(oldImage,null);
  await button(t.retry).click();
  await page.waitForFunction(()=>!!document.querySelector('.editor-media .form-error'));
  assert.equal(state.tickets,2);assert.equal(state.transfers,2);assert.equal(state.completions,1);
  await button(t.retry).click();
  await page.waitForFunction(()=>document.querySelector('.upload-surface img')?.getAttribute('src')==='/identity/graphite-rose.webp');
  assert.equal(state.tickets,2);assert.equal(state.transfers,2);assert.equal(state.completions,2);
  assert.equal(await title().inputValue(),'Unsaved test title');
  state.holdSave=true;await button(t.save).click();
  for(let tries=0;!state.releaseSave && tries<100;tries++)await page.waitForTimeout(50);
  assert(state.releaseSave);assert(await title().isDisabled());
  await button(t.close).click();await page.locator('.leave-draft').waitFor();
  assert(await button(t.discard).isDisabled(),'Leaving during a save is blocked');
  await button(t.keep).click();
  state.releaseSave();state.holdSave=false;
  await page.locator('.editor-save-bar[data-state="error"] .save-hint').waitFor();
  assert(!(await title().isDisabled()));
  assert.equal(await title().inputValue(),'Unsaved test title');
  state.failSave=false;await button(t.save).click();
  await page.locator('.editor-page').waitFor({state:'detached'});
  assert.equal(state.saved.title,'Unsaved test title');assert.equal(state.saved.imageId,'replacement-image');
  await open();state.holdTransfer=true;
  const started=page.waitForRequest(request=>request.url().includes('/qa-image-transfer/'));
  await page.locator('input[type=file]').setInputFiles('assets/studies/rose-study.png');await started;
  const aborted=page.waitForEvent('requestfailed',request=>request.url().includes('/qa-image-transfer/'));
  await button(t.close).click();await page.locator('.leave-draft').waitFor();
  await button(t.discard).click();await page.locator('.editor-page').waitFor({state:'detached'});
  await aborted;state.releaseTransfer();state.holdTransfer=false;
  assert.equal(state.completions,2,'Leaving must not start processing a cancelled transfer');
  await open();await title().fill('Discard this change');
  await button(t.signout).click();await page.locator('.leave-draft').waitFor();
  assert.equal(state.signedOut,false);
  await button(t.discard).click();await page.locator('.artist-login').waitFor();
  assert.equal(state.signedOut,true);
  console.log('PASS discard protection, reload, upload and processing retries, failed save, sign-out',lang,width);
  await page.close();
 }
}finally{await browser.close();}
