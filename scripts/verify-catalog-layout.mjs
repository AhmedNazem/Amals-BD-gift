import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import {verifyCatalogReturn} from './verification/verifyCatalogReturn.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({viewport:{width:390,height:844}});
  await page.addInitScript(() => {
    window.catalogArrivals = [];
    document.addEventListener('animationstart', event => {
      if(event.animationName==='catalog-arrive') window.catalogArrivals.push(event.target.dataset.entrance);
    });
  });
  await page.goto(base+'/catalog');
  const last = page.locator('.catalog-work').last();
  await last.scrollIntoViewIfNeeded();
  const id = await last.getAttribute('data-entrance');
  await page.waitForFunction(key => window.catalogArrivals.includes(key), id);
  await page.getByRole('heading',{level:1}).scrollIntoViewIfNeeded();
  await last.scrollIntoViewIfNeeded();
  await last.locator('h2 a').click();
  await page.goBack();
  await page.waitForFunction(()=>document.activeElement?.id==='catalog-title-a-little-nocturne');
  assert.equal(await page.evaluate(key=>window.catalogArrivals.filter(id=>id===key).length,id),1);
  for(const [width,height,zoom] of [[360,640,1],[768,1024,1],[1024,768,1],[844,390,1],[1366,768,2],[320,480,1]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(zoom=>{document.documentElement.style.zoom=zoom},zoom);
    const fits = await page.evaluate(()=>{
      const statement=document.querySelector('.catalog-statement').getBoundingClientRect();
      const heading=document.querySelector('.catalog-heading h1').getBoundingClientRect();
      return statement.top>=heading.bottom-1 && document.documentElement.scrollWidth<=innerWidth+1;
    });
    assert(fits, 'Heading or horizontal overflow at '+[width,height,zoom]);
  }
  await page.evaluate(()=>{document.documentElement.style.zoom=''});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'/catalog');
  await last.scrollIntoViewIfNeeded();
  assert.deepEqual(await page.evaluate(()=>window.catalogArrivals),[]);
  await verifyCatalogReturn(page,base);
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await plain.goto(base+'/catalog');
  assert(await plain.locator('.catalog-statement').isVisible());
  assert.equal(await plain.locator('.catalog-work h2 a').count(),3);
  await plain.locator('.catalog-work h2 a').first().click();
  await plain.locator('.inspection-art').waitFor();
  console.log('PASS one-time scroll entrance, Back, responsive layout, 2x CSS zoom, reduced motion and no-JavaScript links');
} finally { await browser.close(); }
