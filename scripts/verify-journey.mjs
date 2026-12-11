import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome' });
const nocturne = 'A little nocturne';

async function enterCourt(page, touch) {
  const gallery = page.locator('.room-gallery');
  if (touch) {
    // Follow the bend toward the right, then tap farther into the straight passage.
    for (const [x, y] of [[335,564],[335,564],[335,564],[335,564],[335,564],[305,548],[230,535],[195,525]]) {
      if (await gallery.count()) break;
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(2100);
    }
  } else {
    await page.locator('.scene-surface').focus();
    await page.keyboard.down('ArrowUp');
  }
  try { await gallery.waitFor({ timeout: 30000 }); }
  finally { if (!touch) await page.keyboard.up('ArrowUp'); }
  await page.locator('.room-cover').waitFor({ state: 'detached' });
}

async function reachMenu(page, touch) {
  const menu = page.locator('.ink-menu');
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    try {
      for (let i = 0; i < 6 && !await menu.isVisible(); i++) {
        await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:320,y:650}]});
        await cdp.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x:55,y:650}]});
        await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
        await page.waitForTimeout(2400);
      }
    } finally { await cdp.detach(); }
  } else {
    await page.locator('.scene-surface').focus();
    await page.keyboard.down('ArrowRight');
  }
  try { await menu.waitFor({ timeout: 25000 }); }
  finally { if (!touch) await page.keyboard.up('ArrowRight'); }
}

async function verify(touch) {
  const page = await browser.newPage({viewport: touch ? {width:390,height:844} : {width:1366,height:768},
    hasTouch:touch, isMobile:touch});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const activate = locator => touch ? locator.tap() : locator.press('Enter');
  const heading = name => page.getByRole('heading', {name,exact:true});
  const button = name => page.getByRole('button', {name,exact:true});
  try {
    await page.goto(base);
    await page.locator('.entrance-cover').waitFor({state:'detached'});
    await enterCourt(page, touch);
    // The 3D room's own canvas (the falling petals draw on another): it must survive the whole journey, not be rebuilt.
    const scene = 'canvas:not(.rose-fall)';
    const canvas = await page.locator(scene).elementHandle();
    // Whichever painting Room Studio hangs first in the court; the arrangement is the artist's to change.
    const marker = page.locator('[id^="approach-"]').first();
    await activate(marker);
    await button('Close painting').waitFor();
    await activate(button('Close painting'));
    await marker.waitFor();
    await reachMenu(page, touch);
    const menuUrl = page.url();
    const search = page.getByRole('searchbox', {name:'Search artwork titles'});
    await search.fill('e');
    const title = page.locator('#menu-work-a-little-nocturne');
    await title.scrollIntoViewIfNeeded();
    const offsets = () => page.locator('.ink-menu, .menu-works, .menu-works ol').evaluateAll(
      elements => elements.map(el => el.scrollTop));
    if (touch) await title.tap(); else await title.focus();
    await page.locator('.preview-label h2').filter({hasText:nocturne}).waitFor();
    const position = await offsets();
    await activate(touch ? button('Open this work') : title);
    await heading(nocturne).waitFor();
    // Next follows the collection's own order, which the artist can change, wrapping round after the last.
    const order = (await (await page.request.get(new URL('/api/v1/gallery', base).href)).json()).artworks.map(art => art.title);
    const after = order.indexOf(nocturne);
    for (const name of [1, 2].map(step => order[(after + step) % order.length])) {
      await activate(button('Next work'));
      await heading(name).waitFor();
    }
    await page.goBack();
    await page.waitForFunction(() => document.activeElement?.id === 'menu-work-a-little-nocturne');
    assert.equal(page.url(), menuUrl);
    assert.equal(await search.inputValue(), 'e');
    assert.equal(await page.locator('.preview-label h2').innerText(), nocturne);
    assert.deepEqual(await offsets(), position);
    assert(await canvas.evaluate((el, scene) => el === document.querySelector(scene), scene));
    assert.deepEqual(errors, []);
    console.log('PASS uninterrupted visit with ' + (touch ? 'emulated phone touch' : 'desktop keyboard'));
  } finally { await page.close(); }
}

try {
  await verify(false);
  await verify(true);
} finally { await browser.close(); }
