import {returningArtist} from './verification/returning-artist.mjs';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';

const base=process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery=await (await fetch(base+'/api/v1/gallery')).json();
const browser=await chromium.launch({channel:'chrome'});
try {
 for(const lang of ['en','ar']) for(const width of [1366,390,320]){
  const page=await browser.newPage({viewport:{width,height:width>500?900:844},hasTouch:width<500,reducedMotion:'reduce'});
  await returningArtist(page);
  const works=gallery.artworks.map((a,i)=>({...a,imageId:a.image.id,status:i===1?'DRAFT':'PUBLISHED',hasUnpublishedChanges:i===2,revision:1,order:i}));
  const extra={...works[0],id:'qa-extra',slug:'qa-extra',title:'Another study',titleAr:'دراسة أخرى',order:3};
  let ordered;
  await page.route('**/api/v1/admin/**',route=>{
   const r=route.request(),url=new URL(r.url()),key=url.pathname.split('/').pop();
   if(key==='reorder'){ordered=r.postDataJSON();return route.fulfill({json:{ok:true}});}
   if(key==='artworks' && url.searchParams.has('offset'))return setTimeout(()=>route.fulfill({json:{items:[extra],total:4}}),500);
   const fixtures={session:{name:'Artist',email:'artist@amal.test',role:'artist',emailVerified:true},
    settings:gallery.settings,artworks:{items:works,total:4},enquiries:{enquiries:[]},
    room:{roomRevision:1,roomDraft:null,roomLayout:null,roomPrevious:null},letter:{letter:'Test',letterAr:'',signature:'',revision:1}};
   return route.fulfill({json:fixtures[key] || {note:null}});
  });
  await page.goto(base+'/'+lang+'/admin');
  await page.locator('.admin-artwork-row').first().waitFor();
  // Load more first: once she filters or searches, the studio fetches the rest of the collection by itself.
  await page.getByRole('button',{name:lang==='ar'?'تحميل المزيد':'Load more',exact:true}).click();
  assert(await page.getByRole('button',{name:lang==='ar'?'جارٍ التحميل…':'Loading…',exact:true}).isDisabled());
  await page.locator('.admin-artwork-row').nth(3).waitFor();
  assert.equal(await page.locator('.admin-artwork-row').count(),4);
  const search=page.locator('.collection-search input');
  const drafts=page.locator('.admin-list-heading nav button').nth(2);
  // Rows that leave the list fade out first, so wait for it to settle.
  const settle=(n)=>page.waitForFunction(n=>document.querySelectorAll('.admin-artwork-row').length===n,n);
  await drafts.click();
  const row=page.locator('.admin-artwork-row');
  await settle(1);
  assert.equal((await row.locator('.row-number').textContent()).trim(),'02');
  assert(!(await row.locator('.row-order button').first().isDisabled()),'Earlier uses actual collection position');
  await Promise.all([
   page.waitForResponse(r => r.url().endsWith('/api/v1/admin/reorder')),
   row.locator('.row-order button').first().click(),
  ]);
  await page.waitForFunction(()=>document.querySelector('.collection-admin')?.getAttribute('aria-busy')==='false');
  assert.equal(ordered[0].id,works[1].id);assert.equal(ordered[1].id,works[0].id);
  await search.fill(works[1].title);
  await row.locator('.edit-action').click();
  await page.locator('.editor-page > header button').click();
  assert.equal(await search.inputValue(),works[1].title);
  await search.fill('no matching artwork');
  await page.locator('.empty-state button').click();
  await settle(4);
  const nav=page.locator('.admin-sidebar > nav');
  // Each section has its own address and survives a reload.
  await nav.locator('a').nth(1).click();
  await page.waitForURL(base+'/'+lang+'/admin/settings');
  await page.reload();
  await page.locator('.admin-sidebar > nav a[aria-current=page]').waitFor();
  assert.equal(await nav.locator('a[aria-current=page]').count(),1);
  assert.equal(await nav.locator('a[aria-current=page]').getAttribute('href'),'/'+lang+'/admin/settings');
  await nav.locator('a').first().click();
  await page.locator('.admin-artwork-row').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
  for(const button of await nav.locator('a').all()){
   const box=await button.boundingBox();assert(box.height>=44 && box.width>=44);
  }
  await page.screenshot({path:'.preview-logs/collection-'+lang+'-'+width+'.png'});
  console.log('PASS search, filters, true reorder positions, return from editor and navigation reload',lang,width);
  await page.close();
 }
}finally{await browser.close();}
