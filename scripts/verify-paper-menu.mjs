import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'/?room=gallery');
  await page.locator('.entrance-cover').waitFor({state:'detached'});
  await page.locator('.scene-surface').focus();
  await page.keyboard.down('ArrowRight');
  try { await page.locator('.ink-menu').waitFor({timeout:60000}); }
  finally { await page.keyboard.up('ArrowRight'); }
  assert.equal(new URL(page.url()).searchParams.get('view'),'menu');
  await page.reload();
  await page.locator('.ink-menu').waitFor();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  assert.equal(new URL(page.url()).searchParams.get('view'),null);
  await page.reload();
  await page.locator('.entrance-cover').waitFor({state:'detached'});
  assert.equal(await page.locator('.ink-menu').count(),0);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  for (const [width,height] of [[1366,607],[360,640],[390,844],[768,1024],[844,390],[640,360]]) {
    await page.setViewportSize({width,height});
    for(const [slug,motif,ratio] of [
      ['a-rose-in-the-quiet','rose',2/3],['the-way-leaves-listen','leaf',1],['a-little-nocturne','music',1.5],
    ]) {
      await page.locator('#menu-work-'+slug).focus();
      const svg=page.locator('.paper-preview[data-motif="'+motif+'"]');
      await svg.waitFor();
      await svg.locator('animate').waitFor({state:'detached'});
      const box=await svg.boundingBox();
      assert(Math.abs(box.width/box.height-ratio)<.01 && box.height>100);
      if(width===1366 && motif==='leaf') assert.ok(box.width>420,'larger desktop artwork');
      const out=await page.locator('.ink-menu').evaluate(el=>{
        const controls=[...el.querySelectorAll('header, .menu-main-links button, .menu-works input, .menu-works li, .paper-preview, .preview-label, footer')];
        return controls.filter(item=>{
          const r=item.getBoundingClientRect();
          return r.top<-.5 || r.left<-.5 || r.bottom>innerHeight+.5 || r.right>innerWidth+.5;
        }).map(item=>item.tagName+' '+item.className);
      });
      assert.deepEqual(out,[],width+' × '+height+' '+slug);
      assert(await svg.locator('g[mask]').count());
    }
    console.log('PASS all three paper shapes and menu controls at '+width+' × '+height);
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1366,height:607});
  for(const [slug,motif] of [['a-rose-in-the-quiet','rose'],['a-little-nocturne','music']]) {
    await page.locator('#menu-work-'+slug).hover();
    const svg=page.locator('.paper-preview[data-motif="'+motif+'"]');
    await svg.locator('.paper-impact').waitFor();
    await svg.locator('animate').waitFor({state:'detached'});
    assert.equal(await svg.locator('.paper-art').getAttribute('mask'),null);
  }
} finally {await browser.close();}
