import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {uniqueNoteScenes} from '@amal/shared/note-scenes';
import {revealFixture} from './verification/reveal-fixture.mjs';
const base=process.env.GALLERY_VERIFY_URL||'http://127.0.0.1:3000';
const gallery=await(await fetch(base+'/api/v1/gallery')).json();
const drafts=JSON.parse(await readFile('.data/daily-notes-illustrated.draft.json','utf8'));
assert.deepEqual(drafts.map(note=>note.illustration),[...uniqueNoteScenes]);
const notes=drafts.map((note,i)=>({...note,position:i+1,total:30,day:'2026-12-08',openedAt:null}));
const browser=await chromium.launch({channel:'chrome'});await mkdir('.preview-logs/unique-note-scenes',{recursive:true});
const captured=[],geometry=new Set(),motion=new Set();
try{
  for(const [lang,width,height,reducedMotion] of [['en',1440,900,'no-preference'],['ar',390,844,'reduce']]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));await revealFixture(page,gallery);
    let writes=0;page.on('request',request=>{if(request.method()!=='GET'&&request.url().includes('/notes/'))writes++;});
    await page.route('**/api/v1/admin/notes/review/available',r=>r.fulfill({json:{available:true}}));
    await page.route('**/api/v1/admin/notes/review',r=>r.fulfill({json:{notes}}));
    await page.route('**/api/v1/admin/letter',r=>r.fulfill({json:{letter:'',letterAr:'',signature:'',revision:1}}));
    await page.goto(base+'/'+lang+'/admin?tab=letter');await page.locator('.note-review-entry button').click();
    for(let i=0;i<30;i++){
      await page.locator('.envelope-seal').press('Enter');
      if(reducedMotion!=='reduce')await page.locator('.bloom-read').click();
      const art=page.locator('.note-illustration'),svg=art.locator('svg');await expect(art).toHaveAttribute('data-scene',uniqueNoteScenes[i]);
      await expect(svg.locator('[data-note-study]')).toHaveAttribute('data-note-study',uniqueNoteScenes[i]);
      const details=await svg.evaluate(node=>{
        const hero=node.querySelector('[data-note-study]'),attrs=['d','cx','cy','r','rx','ry','x','y','width','height','points','transform'];
        const shapes=[...hero.querySelectorAll('path,circle,ellipse,rect,line,polygon,polyline')];
        const layers=[...hero.querySelectorAll('[class]')];
        return {geometry:shapes.map(shape=>[shape.tagName,...attrs.map(key=>shape.getAttribute(key))]),
          motions:layers.map(layer=>getComputedStyle(layer).animationName).filter(name=>name!=='none').sort(),
          iterations:layers.map(layer=>getComputedStyle(layer).animationIterationCount),count:node.querySelectorAll('*').length,
          title:node.parentElement.getAttribute('aria-label'),svg:node.outerHTML,
          scope:node.querySelector('clipPath').id.replace(/-arch$/,'')};
      });
      assert(details.geometry.length>=5);assert(details.count<130);assert.equal(await svg.locator('image').count(),0);
      assert(!details.title.includes('scenes.')&&!details.title.includes('undefined'));
      if(reducedMotion==='reduce')assert.equal(details.motions.length,0);
      else{
        assert(details.motions.length>0);assert(details.iterations.every(value=>value==='1'));
        geometry.add(createHash('sha256').update(JSON.stringify(details.geometry)).digest('hex'));motion.add(details.motions.join('|'));
        captured.push({id:uniqueNoteScenes[i],svg:details.svg.replaceAll(details.scope,'study-'+i)});
        await writeFile(`.preview-logs/unique-note-scenes/${i+1}-${uniqueNoteScenes[i]}.svg`,captured.at(-1).svg);
      }
      await expect.poll(()=>art.evaluate(el=>{const a=el.querySelector('svg').getBoundingClientRect(),b=el.closest('.note-visual').getBoundingClientRect();return a.height>0&&a.height<=b.height+1;})).toBe(true);
      assert.equal(await page.locator('.note-letter').evaluate(el=>el.scrollHeight>el.clientHeight||el.scrollWidth>el.clientWidth),false);
      if(i%5===0)await page.screenshot({path:`.preview-logs/unique-note-scenes/${lang}-${i+1}.png`});
      if(i<29)await page.locator('.note-study-nav button').last().click();
    }
    await page.keyboard.press('Escape');await expect(page.locator('.note-review-entry button')).toBeFocused();
    assert.deepEqual(errors,[]);assert.equal(writes,0);await page.close();console.log(`PASS 30 unique illustrations, localization, bounds, motion and privacy ${lang} ${width}px`);
  }
  assert.equal(geometry.size,30);assert(motion.size>=25);
  const sheet=await browser.newPage({viewport:{width:1500,height:2100}});
  await sheet.setContent(`<style>body{margin:0;padding:24px;background:#eee5d9;color:#4a3b43;font:14px Georgia}main{display:grid;grid-template-columns:repeat(5,1fr);gap:18px}figure{margin:0;padding:10px;background:#faf3e7;text-align:center}svg{display:block;width:100%;height:270px}figcaption{padding:8px;line-height:1.5}</style><main>${captured.map((item,i)=>`<figure>${item.svg}<figcaption>${i+1}. ${item.id.replaceAll('-',' ')}</figcaption></figure>`).join('')}</main>`);
  await sheet.screenshot({path:'.preview-logs/unique-note-scenes/contact-sheet.png',fullPage:true});await sheet.close();
  console.log('PASS 30 distinct geometric compositions, finite motion signatures and contact sheet');
}finally{await browser.close();}
