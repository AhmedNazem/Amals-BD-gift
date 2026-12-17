import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {uniqueNoteScenes} from '@amal/shared/note-scenes';
import {revealFixture} from './verification/reveal-fixture.mjs';

const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({channel:'chrome'});
const dir='.preview-logs/bouquets';
await mkdir(dir,{recursive:true});
const notes=uniqueNoteScenes.map((illustration,i)=>({position:i+1,illustration,total:30,day:'2026-12-17',
  text:'A sample for the studio. Each flower unfolds beside the letter.',
  textAr:'هاي معاينة للمرسم. تتفتّح كل وردة بهدوء يمّ الرسالة.',signature:'M',signatureAr:'م',openedAt:null}));
const art=new Map(), sequence=[];
try{
  for(const [lang,width,height] of [['ar',1366,608],['en',390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[],writes=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.method()!=='GET'&&r.url().includes('/admin/notes'))writes.push(r.url());});
    await revealFixture(page,{artworks:[],settings:{}});
    await page.route('**/api/v1/admin/letter',r=>r.fulfill({json:{letter:notes[0].text,letterAr:notes[0].textAr,signature:'M',revision:1}}));
    await page.route('**/api/v1/admin/notes/review/available',r=>r.fulfill({json:{available:true}}));
    await page.route('**/api/v1/admin/notes/review',r=>r.fulfill({json:{notes}}));
    await page.goto(base+'/'+lang+'/admin/letter');
    await expect(page.locator('.letter-paper .bouquet-art')).toBeVisible({timeout:15000});
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:dir+'/page-'+lang+'.png'});
    await page.locator('.note-review-entry button').click();
    for(const [i,note] of notes.entries()){
      await page.locator('.envelope-seal').press('Enter');
      const flower=page.locator('.note-letter .bouquet-art');
      await expect(flower).toBeInViewport({ratio:.99});
      await expect(page.locator('.note-page-live')).toContainText(lang==='ar'?note.textAr:note.text);
      const key=await flower.getAttribute('data-bouquet');
      if(lang==='ar')sequence.push(key);else assert.equal(key,sequence[i]);
      if(!art.has(key))art.set(key,await flower.evaluate(svg=>svg.outerHTML));
      if(i===0)await page.screenshot({path:dir+'/letter-'+lang+'.png'});
      if(i<notes.length-1)await page.locator('.note-study-nav button').last().click();
    }
    assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);assert.equal(art.size,10);
    await page.close();console.log('PASS',lang,'30 previews, 10 arrangements, no writes');
    if(lang==='ar'){
      const sheet=await browser.newPage({viewport:{width:1350,height:684}});
      await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(5,1fr);background:#faf1e4;color:#492835}
        figure{margin:0;padding:12px 4px;text-align:center;font:italic 22px Georgia;text-transform:capitalize}
        svg{width:100%;height:286px}</style>`+[...art].map(([title,svg])=>`<figure>${svg}<figcaption>${title}</figcaption></figure>`).join(''));
      await sheet.screenshot({path:dir+'/ten-bouquets.png',fullPage:true});await sheet.close();
    }
  }
}finally{await browser.close();}
