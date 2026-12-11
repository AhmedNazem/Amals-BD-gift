// Returning from a painting brings the catalog back as it was: the catalog page itself and the "All works" catalog the
// room's menu opens in place. Closed with browser Back and with the painting's Close button, in both languages, at
// 1366 × 607 and on a phone. Run against the local preview: npm run verify:catalog-return
import { chromium } from '@playwright/test';

const base = (process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000').replace(/\/(en|ar)\/?$/, '');
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
const check = (name, ok, info = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + info}`);
const state = (p) => p.evaluate(() => {
  const s = document.querySelector('.catalog-page input[type=search], .catalog-page .catalog-toolbar input');
  return { q: s?.value, y: Math.round(scrollY), focus: document.activeElement?.id || document.activeElement?.tagName, path: location.pathname, open: !!document.querySelector('.detail-dialog') };
});
async function journey(lang, close, [w, h], room) {
  const tag = `${lang} ${w}x${h} ${room ? 'in-room catalog' : 'catalog page'} via ${close}`;
  const p = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600 });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message.slice(0, 100)));
  if (room) {
    await p.goto(`${base}/${lang}`, { timeout: 240000 });
    await p.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 120000 });
    await p.locator('.scene-surface').focus(); await p.keyboard.down('ArrowUp');
    await p.locator('.room-gallery').waitFor({ timeout: 30000 }); await p.keyboard.up('ArrowUp');
    await p.getByRole('button', { name: /Menu|القائمة/ }).first().click();
    await p.locator('.ink-menu').waitFor({ timeout: 20000 });
    await p.locator('.menu-main-links button').first().click();
    await p.locator('.catalog-page').waitFor({ timeout: 20000 });
  } else await p.goto(`${base}/${lang}/catalog`, { waitUntil: 'load', timeout: 240000 });
  const search = p.locator('.catalog-toolbar input');
  await search.fill('e');
  const card = p.locator('.catalog-grid a').nth(1);
  await card.scrollIntoViewIfNeeded(); await p.mouse.wheel(0, 120); await p.waitForTimeout(500);
  await card.focus();
  const before = await state(p);
  await card.press('Enter');
  await p.locator('.detail-dialog').waitFor({ timeout: 20000 });
  await p.waitForTimeout(600);
  await p.getByRole('button', { name: /Next work|العمل التالي/ }).first().click().catch(() => {});
  await p.waitForTimeout(800);
  if (close === 'Back') await p.goBack(); else await p.getByRole('button', { name: /Close painting|إغلاق/ }).first().click();
  await p.locator('.detail-dialog').waitFor({ state: 'detached', timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(900);
  const after = await state(p);
  check(`${tag}: catalog shown again`, !after.open && await p.locator('.catalog-page').isVisible(), JSON.stringify(after));
  check(`${tag}: same address`, after.path === before.path, `${before.path} -> ${after.path}`);
  check(`${tag}: search kept`, after.q === before.q, `${before.q} -> ${after.q}`);
  check(`${tag}: scroll kept (±4px)`, Math.abs(after.y - before.y) <= 4, `${before.y} -> ${after.y}`);
  check(`${tag}: focus back on a painting card`, typeof after.focus === 'string' && after.focus.startsWith('catalog-'), `${before.focus} -> ${after.focus}`);
  check(`${tag}: no page errors`, !errors.length, errors.join('; '));
  await p.close();
}
const safely = (...a) => journey(...a).catch((e) => check(`${a.join(' ')} ran`, false, e.message.slice(0, 160)));
for (const room of [false, true]) for (const close of ['Back', 'Close']) for (const lang of ['en', 'ar']) await safely(lang, close, [1366, 607], room);
await safely('en', 'Back', [390, 664], false);
console.log(results.join('\n')); console.log(`${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
await browser.close();
