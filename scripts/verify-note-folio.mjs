import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {revealFixture} from './verification/reveal-fixture.mjs';
import {legacyNoteScenes as noteScenes} from '@amal/shared/note-scenes';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const gallery=await(await fetch(base+'/api/v1/gallery')).json();
const notes=Array.from({length:30},(_,i)=>({position:i+1,total:30,day:'2026-12-08',openedAt:null,
  text:i===1?'Take one small step. '.repeat(180):'Leave a little space for a quiet beginning. Small steps are worth noticing.',
  textAr:i===1?'خذي خطوة صغيرة على مهلچ. '.repeat(180):'خلي مساحة لبداية هادئة. الخطوات الصغيرة هم إلها قيمة، وعلى مهلچ.',
  signature:'With warm wishes',signatureAr:'بكل لطف',illustration:noteScenes[i%6]}));
const browser=await chromium.launch({channel:'chrome'});await mkdir('.preview-logs/note-folio',{recursive:true});
const onlyLang=process.argv.find(arg=>arg.startsWith('--lang='))?.split('=')[1];
const onlySize=process.argv.find(arg=>arg.startsWith('--size='))?.split('=')[1];
try{
  for(const lang of ['en','ar'])for(const [width,height] of [[1440,900],[768,900],[390,844],[320,568],[320,400],[844,390],[640,360]]){
    if(onlyLang&&lang!==onlyLang||onlySize&&onlySize!==`${width}x${height}`)continue;
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:width===320?'reduce':'no-preference'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));await revealFixture(page,gallery);
    let writes=0;page.on('request',request=>{if(request.method()!=='GET'&&request.url().includes('/notes/'))writes++;});
    const read=async()=>{if(width!==320)await page.locator('.bloom-read').click();};
    await page.route('**/api/v1/admin/notes/review/available',route=>route.fulfill({json:{available:true}}));
    await page.route('**/api/v1/admin/notes/review',route=>route.fulfill({json:{notes}}));
    await page.route('**/api/v1/admin/letter',route=>route.fulfill({json:{letter:'A private letter.',letterAr:'رسالة خاصة.',signature:'S',revision:1}}));
    await page.goto(base+'/'+lang+'/admin');
    await page.getByRole('link',{name:lang==='ar'?'رسالة لكِ':'A note for you',exact:true}).first().click();
    const opener=page.locator('.note-review-entry button');await opener.click();
    const modal=page.getByRole('dialog'),seal=modal.locator('.envelope-seal');await expect(seal).toBeFocused();
    await seal.press('Enter');await read();await expect(modal.locator('.note-letter')).toBeVisible();
    await expect(modal.locator('#note-title')).toBeFocused();
    await expect(modal.locator('.note-illustration')).toHaveAttribute('data-scene','dawn');
    if(height>=480||width>620){
      await expect.poll(()=>modal.locator('.note-visual').evaluate(frame=>{
        const svg=frame.querySelector('svg');if(!svg)return false;
        const art=svg.getBoundingClientRect(),box=frame.getBoundingClientRect();
        return art.height>0&&art.y>=box.y-1&&art.bottom<=box.bottom+1;
      })).toBe(true);
    }
    if(height>=480||width>620){
      await modal.locator('.note-scene-art').evaluate(el=>el.dataset.previous='true');
      await modal.locator('.note-illustration').click();await expect(modal.locator('.note-scene-art')).not.toHaveAttribute('data-previous','true');
    }
    if(width===320)assert.equal(await modal.locator('.scene-light').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    assert.equal(await modal.locator('.note-salutation').count(),0);
    await modal.locator('.note-modal-tools button').first().click();await expect(modal).toHaveAttribute('lang',lang==='ar'?'en':'ar');
    await page.screenshot({path:`.preview-logs/note-folio/${lang}-${width}-${height}.png`});
    await modal.locator('.note-study-nav button').last().click();await expect(modal.locator('.envelope-seal')).toBeFocused();await modal.locator('.envelope-seal').click();await read();
    await expect(modal.locator('.note-illustration')).toHaveAttribute('data-scene','lantern');
    await expect(modal).toHaveAttribute('lang',lang==='ar'?'en':'ar');
    const paper=modal.locator('.note-letter');await page.evaluate(()=>document.fonts.ready);
    const normalize=text=>text.replace(/\s+/g,' ').trim(),collected=[];
    let lastSignature='';
    for(let part=0;part<200;part++){
      await expect(modal.locator('.note-page-live')).toHaveAttribute('data-page',String(part));
      await expect.poll(()=>modal.locator('.note-page-live').evaluate(el=>el.getBoundingClientRect().height<=el.parentElement.clientHeight+1)).toBe(true);
      collected.push(...await modal.locator('.note-page-content .note-body').allTextContents());
      lastSignature=(await modal.locator('.note-page-content .note-signature').allTextContents()).join('')||lastSignature;
      const next=modal.locator('.note-page-navigation button').last();if(!await next.count()||await next.isDisabled())break;
      await next.click();
    }
    assert.equal(normalize(collected.join(' ')),normalize(lang==='ar'?notes[1].text:notes[1].textAr));
    assert.equal(lastSignature,lang==='ar'?notes[1].signature:notes[1].signatureAr);
    assert.equal(await paper.evaluate(el=>el.scrollHeight>el.clientHeight),false,'Paper must not need vertical scrolling');
    assert.equal(await paper.evaluate(el=>el.scrollWidth>el.clientWidth),false,'Long paragraphs must wrap inside the paper');
    await expect(paper.locator('footer .note-return')).toBeInViewport();
    assert.equal(await modal.evaluate(el=>el.scrollWidth>el.clientWidth),false);
    await page.screenshot({path:`.preview-logs/note-folio/${lang}-${width}-${height}-long.png`});
    if(lang==='en'&&width===1440)for(const scene of noteScenes.slice(2)){
      await modal.locator('.note-study-nav button').last().click();await modal.locator('.envelope-seal').click();await read();
      await expect(modal.locator('.note-illustration')).toHaveAttribute('data-scene',scene);
    }
    await modal.locator('.note-modal-tools button').first().focus();await page.keyboard.press('Shift+Tab');
    await expect(modal.locator('.note-letter footer button').last()).toBeFocused();
    await page.keyboard.press('Tab');await expect(modal.locator('.note-modal-tools button').first()).toBeFocused();
    await page.keyboard.press('Escape');await expect(modal).toHaveCount(0);await expect(opener).toBeFocused();
    await opener.click();await modal.locator('.envelope-seal').click();await read();await expect(modal.locator('.note-letter')).toBeVisible();
    await page.screenshot({path:`.preview-logs/note-folio/${lang}-${width}-${height}.png`});
    await page.keyboard.press('Escape');assert.equal(writes,0);assert.deepEqual(errors,[]);await page.close();
    console.log(`PASS illustrated notes, language, paged copy, no scrolling, keyboard and private study ${lang} ${width}x${height}px`);
  }
}finally{await browser.close();}
