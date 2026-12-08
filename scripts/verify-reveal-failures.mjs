import {revealPicker} from './verification/reveal-picker.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { revealFixture } from './verification/reveal-fixture.mjs';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const mode of ['missing-map','unsupported-motion','rapid-selection','focused-missing-map','focused-unsupported-motion','focused-rapid-selection']) {
    const scenario=mode.replace('focused-','');
    const page = await browser.newPage({viewport:{width:1366,height:900}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await revealFixture(page,mode.startsWith('focused-') ? {...gallery,artworks:gallery.artworks.map(art=>({...art,revealFocus:{x:.2,y:.7}}))} : gallery);
    let release;
    if(scenario==='missing-map')await page.route('**/reveals/presets/v1/ink-drop-*.png',route=>route.fulfill({status:404,body:''}));
    if(scenario==='unsupported-motion')await page.addInitScript(()=>Object.defineProperty(SVGAnimateElement.prototype,'beginElement',{value:undefined,configurable:true}));
    if(scenario==='rapid-selection')await page.route('**/reveals/presets/v1/ink-drop-*.png',route=>new Promise(resolve=>{
      release=()=>route.fulfill({status:404,body:''}).catch(()=>{}).finally(resolve);
    }));
    await page.goto(base+'/en/admin');await page.locator('.admin-thumbnail').first().click();
    const panel=page.locator('.artwork-reveal'),picker=revealPicker(panel);
    if(scenario==='rapid-selection')await Promise.all([
      page.waitForRequest(request=>request.url().includes('/ink-drop-')),picker.selectOption('ink-drop'),
    ]);else await picker.selectOption('ink-drop');
    if(scenario==='rapid-selection') {
      await picker.selectOption('rose-unfurl');await picker.selectOption('tidal-wash');
      await page.waitForFunction(()=>document.querySelector('.artwork-reveal .paper-preview')?.getAttribute('data-reveal-preset')==='tidal-wash');
      release?.();
      await page.waitForTimeout(100);
      assert.equal(await panel.locator('.paper-preview').getAttribute('data-reveal-preset'),'tidal-wash');
    } else {
      await page.waitForFunction(()=>document.querySelector('.artwork-reveal .paper-art')?.getAttribute('mask')===null);
      assert.equal(await panel.locator('animate').count(),0);
    }
    assert.deepEqual(errors,[]);await page.close();console.log('PASS reveal '+mode);
  }
} finally {await browser.close();}
