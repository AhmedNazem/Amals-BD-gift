import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader']});
try {
  const context = await browser.newContext({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce',
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const stick = page.locator('.walk-stick');
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  async function hold(dx,dy) {
    await stick.waitFor({timeout:60000});
    const box = await stick.boundingBox();
    const x = box.x+box.width/2, y = box.y+box.height/2;
    await touch('touchStart',[{x,y}]);
    await touch('touchMove',[{x:x+dx,y:y+dy}]);
    assert.equal(await stick.getAttribute('data-held'),'');
  }
  await page.goto(base+'/ar');
  await hold(0,-45);
  await page.locator('main.room-gallery').waitFor({timeout:90000});
  await touch('touchEnd',[]);
  await hold(16,0);
  await touch('touchCancel',[]);
  assert.equal(await stick.getAttribute('data-held'),null);
  await hold(45,0);
  await page.locator('.ink-menu').waitFor({timeout:90000});
  await touch('touchEnd',[]);
  assert.equal(await stick.count(),0);
  await page.locator('.ink-menu header button').click();
  await stick.waitFor();
  assert.equal(await stick.getAttribute('data-held'),null);
  console.log('PASS touch steering through the hall and gallery, cancellation, and release across overlays');
} finally { await browser.close(); }
