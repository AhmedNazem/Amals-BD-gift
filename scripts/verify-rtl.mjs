import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
// Arabic pages read right to left: legible Arabic type, mirrored arrows, isolated values, one digit style.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const art = gallery.artworks.find((a) => a.dimensions) || gallery.artworks[0];
const devices = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
};
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const pass = (name) => console.log('PASS ' + name);

// Arabic text smaller than 12px, or letter-spaced (spacing breaks the joins between Arabic letters).
const arabicTypeProblems = () => {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    const text = walker.currentNode.textContent.trim();
    if (!text || !/[؀-ۿ]/.test(text) || !el.getClientRects().length || el.closest('[aria-hidden="true"]')) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || parseFloat(style.fontSize) === 0) continue;
    const spacing = style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing);
    if (parseFloat(style.fontSize) < 12 || spacing > 0.5)
      out.push(`${style.fontSize}/${style.letterSpacing} ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${text.slice(0, 30)}"`);
  }
  return out;
};

try {
  for (const [device, options] of Object.entries(devices)) {
    const page = await browser.newPage(options);
    for (const path of ['/ar/catalog', `/ar/gallery/${art.slug}`, '/ar/no-such-wall']) {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      assert.deepEqual(await page.evaluate(arabicTypeProblems), [], `${device} ${path} Arabic type`);
    }
    pass(`${device}: Arabic text is at least 12px and not letter-spaced`);

    await page.goto(`${base}/ar/gallery/${art.slug}`, { waitUntil: 'networkidle' });
    const arrows = await page.locator('svg.lucide-arrow-left, svg.lucide-arrow-right').evaluateAll((all) =>
      all.filter((svg) => svg.getClientRects().length).map((svg) => getComputedStyle(svg).transform),
    );
    assert(arrows.length > 0, 'artwork page has direction arrows');
    assert(arrows.every((t) => t.startsWith('matrix(-1')), `${device} arrows mirrored: ${arrows}`);
    pass(`${device}: back, previous and next arrows point the Arabic way`);

    assert.equal(await page.locator('.art-caption span[dir="auto"]').count(), art.dimensions ? 1 : 0, 'caption dimensions isolated');
    const price = await page.locator('.quote-price').textContent();
    assert.match(price, /[٠-٩]/, 'artwork price in Arabic digits');
    if (art.currency === 'USD') assert(price.includes('\u2066US$\u2069'), 'US$ kept whole in Arabic');
    pass(`${device}: dimensions are isolated and the price uses Arabic digits`);

    await page.goto(`${base}/en/gallery/${art.slug}`, { waitUntil: 'networkidle' });
    const english = await page.evaluate(() => ({
      eyebrow: getComputedStyle(document.querySelector('.detail-label .eyebrow')).fontSize,
      arrow: getComputedStyle(document.querySelector('svg.lucide-arrow-left')).transform,
      switchSize: getComputedStyle(document.querySelector('.language-switch')).fontSize,
      price: document.querySelector('.quote-price').textContent,
    }));
    const phone = device === 'phone';
    assert.deepEqual(english, { eyebrow: phone ? '8px' : '9px', arrow: 'none', switchSize: phone ? '18px' : '20px', price: english.price.replace(/[٠-٩]/g, '?') });
    pass(`${device}: English page is unchanged`);
    await page.close();
  }

  const page = await browser.newPage(devices.desktop);
  const items = gallery.artworks.map((a, i) => ({ ...a, imageId: 'x' + i, status: 'PUBLISHED', revision: 1, hasUnpublishedChanges: false }));
  const fixtures = {
    session: { name: 'Artist', email: 'artist@amal.test', twoFactorEnabled: true, role: 'artist' },
    settings: gallery.settings,
    artworks: { items, total: items.length },
    enquiries: { enquiries: [{ id: 'e1', email: 'visitor@example.test', title: 'Rose study', dimensions: '30 × 40 cm', price: '120', currency: 'USD', message: 'Still available?', readAt: null, createdAt: new Date().toISOString() }] },
  };
  await page.route('**/api/v1/admin/**', (route) => {
    const key = new URL(route.request().url()).pathname.split('/').pop().split('?')[0];
    return fixtures[key] ? route.fulfill({ json: fixtures[key] }) : route.fulfill({ status: 404, json: { message: 'fixture missing' } });
  });
  await page.goto(base + '/ar/admin', { waitUntil: 'networkidle' });
  await page.locator('.admin-thumbnail').first().click();
  const title = page.locator('.field-pair input:not([dir])').first();
  assert.equal(await title.evaluate((el) => getComputedStyle(el).unicodeBidi), 'plaintext', 'English input follows its text');
  pass('English fields in the Arabic artist space follow the direction of their text');
  await page.goto(base + '/ar/admin', { waitUntil: 'networkidle' });
  await page.locator('.admin-sidebar nav button').nth(1).click();
  assert.equal(await page.locator('.artist-inbox article bdi').count(), 2, 'inbox size and price isolated');
  assert.match(await page.locator('.artist-inbox article').first().innerText(), /[٠-٩]/, 'inbox price in Arabic digits');
  pass('Inbox keeps size and price readable in Arabic');
} finally {
  await browser.close();
}
