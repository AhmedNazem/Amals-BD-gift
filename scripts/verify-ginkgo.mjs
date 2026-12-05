import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const url = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({channel: 'chrome'});
await mkdir('.preview-logs', {recursive: true});
try {
  for (const touch of [false, true]) {
    const page = await browser.newPage({
      viewport: touch ? {width:390,height:844} : {width:1366,height:768}, hasTouch:touch, isMobile:touch,
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url + '/?room=gallery');
    await page.locator('.entrance-cover').waitFor({state:'detached'});
    const activate = locator => touch ? locator.tap() : locator.click();
    await activate(page.getByRole('button',{name:'Menu',exact:true}));
    const leaf = page.locator('#menu-work-the-way-leaves-listen');
    const selectLeaf = () => touch ? leaf.tap() : leaf.hover();
    await selectLeaf();
    const preview = page.locator('.paper-preview[data-motif="leaf"]');
    const start = await preview.locator('animate').evaluate(animation => {
      const svg = animation.ownerSVGElement;
      svg.pauseAnimations();
      return animation.getStartTime();
    });
    const box = await preview.boundingBox();
    assert(box.width <= page.viewportSize().width && box.height > 200);
    const coverage = [];
    for (const [name, seconds] of [['impact',.5],['veins',1.15],['wash',1.8],['paper',3.5]]) {
      await preview.evaluate((el, time) => el.setCurrentTime(time), start+seconds);
      const shot = await preview.screenshot({path:'.preview-logs/ginkgo-'+(touch?'phone':'desktop')+'-'+name+'.png'});
      const pixels = await sharp(shot).greyscale().raw().toBuffer();
      coverage.push(pixels.reduce((sum, value) => sum + Number(value > 65), 0)/pixels.length);
    }
    assert(coverage[0] < .02 && coverage[1] > .02 && coverage[2] > coverage[1]+.15 && coverage[3] > .85 && coverage[3] < .96,
      'Expected increasing ink coverage, measured '+coverage.join(', '));
    await page.emulateMedia({reducedMotion:'reduce'});
    const rose = page.locator('#menu-work-a-rose-in-the-quiet');
    if (touch) await rose.tap(); else await rose.hover();
    await preview.waitFor({state:'detached'});
    await selectLeaf();
    await preview.waitFor();
    await preview.locator('animate').waitFor({state:'detached'});
    await page.emulateMedia({reducedMotion:'no-preference'});
    if (touch) await rose.tap(); else await rose.hover();
    await preview.waitFor({state:'detached'});
    await selectLeaf();
    await activate(page.getByRole('button',{name:'Open this work'}));
    await page.getByRole('heading',{name:'The way leaves listen',exact:true}).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS', touch?'phone':'desktop', 'coverage', coverage.map(v=>Math.round(v*100)));
    await page.close();
  }
} finally { await browser.close(); }
