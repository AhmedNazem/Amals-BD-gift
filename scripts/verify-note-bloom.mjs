import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {revealFixture} from './verification/reveal-fixture.mjs';

const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({channel:'chrome'});
const note={position:1,total:30,day:'2026-12-17',text:'A test note.',textAr:'رسالة تجريبية.',
  signature:'',signatureAr:'',openedAt:null,illustration:'rose-tea'};
await mkdir('.preview-logs/bloom',{recursive:true});
try {
  for(const [lang,width,height] of [['en',1366,720],['ar',390,844],['ar',844,390],['en',320,400]]) {
    const touch=lang==='ar', reduced=width===320;
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:reduced?'reduce':'no-preference'});
    const errors=[],writes=[];
    page.on('pageerror',err=>errors.push(err.message));
    await revealFixture(page,{artworks:[],settings:{}});
    await page.route('**/api/v1/admin/notes/today',r=>r.fulfill({json:{note}}));
    await page.route('**/api/v1/admin/notes/today/opened',r=>{
      writes.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}});
    });
    await page.route('**/api/v1/admin/letter',r=>r.fulfill({json:{
      letter:'A saved letter.',letterAr:'رسالة محفوظة.',signature:'M',revision:1,
    }}));
    await page.goto(base+'/'+lang+'/admin/letter');
    const grow=page.locator('.bloom-grow'),flower=page.locator('.note-bloom'),read=page.locator('.bloom-read');
    await page.locator('.envelope-seal').press('Enter');
    const visual=page.locator('.note-visual');
    await expect(page.locator('.note-letter')).toBeVisible();
    await expect(page.locator('.note-reading-title')).toBeFocused();
    await expect(flower).toHaveCount(0);
    if(!reduced){
      await expect(visual.locator('.bouquet-art')).toHaveAttribute('data-bouquet','peony');
      await expect(visual.locator('.bouquet-head').first()).toHaveCSS('animation-name','lift-flower');
      await expect(page.locator('.note-page-live')).toHaveCSS('animation-name','letter-appears');
      await visual.locator('.note-illustration').click();
      await expect(visual.locator('.note-illustration')).toHaveAttribute('aria-expanded','true');
      await visual.locator('.note-illustration').click();
      await expect(visual.locator('.letter-bouquet')).toBeVisible();
    }
    await expect.poll(()=>writes.length).toBe(1);
    await page.keyboard.press('Escape');
    const entry=page.locator('.bloom-entry');
    await entry.click();
    await expect(grow).toBeFocused();
    if(!reduced){
      const box=await page.locator('.bloom-label').boundingBox();
      const pt={x:box.x+box.width/2,y:box.y+box.height/2};
      const cdp=await page.context().newCDPSession(page);
      const down=async()=>{
        if(touch)return cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
        await page.mouse.move(pt.x,pt.y);await page.mouse.down();
      };
      const up=()=>touch?cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):page.mouse.up();
      const value=()=>flower.evaluate(el=>Number(el.style.getPropertyValue('--bloom')));
      await down();await expect.poll(value).toBeGreaterThan(.08);await up();
      await expect.poll(value).toBe(0);await expect(flower).toHaveAttribute('data-phase','bud');
      await page.screenshot({path:`.preview-logs/bloom/bud-${width}.png`});
      await down();await expect(flower).toHaveAttribute('data-phase','open');await up();
      const prints=page.locator('.bloom-print');
      await expect(prints).toHaveCount(3);await page.waitForTimeout(1150);
      await page.screenshot({path:`.preview-logs/bloom/open-${width}.png`});
      for(const print of await prints.all()){
        await expect(print).toBeInViewport({ratio:.99});
        await print.click();await expect(print).toHaveAttribute('aria-expanded','true');
        await expect(print.locator('b')).toBeVisible();await print.click();
      }
      await expect(read).toBeInViewport({ratio:1});
      await grow.click();await expect.poll(value).toBe(0);
      assert.equal(writes.length,1);
    }
    await grow.press('Enter');
    await expect(flower).toHaveAttribute('data-phase','open');
    await page.locator('.note-modal-tools button').first().click();
    await read.click();
    await expect(page.locator('.note-page-live')).toContainText(lang==='ar'?'A saved letter.':'رسالة محفوظة.');
    await page.keyboard.press('Escape');await expect(entry).toBeFocused();
    assert.deepEqual(writes,[{day:note.day}]);assert.deepEqual(errors,[]);
    await page.close();console.log('PASS bloom, saved letter, focus and delivery',lang,width,height);
  }
} finally { await browser.close(); }
