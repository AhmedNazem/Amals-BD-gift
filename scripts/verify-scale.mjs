// Round 5 scale check against the local gallery after `npm run scale:seed -w @amal/api -- 250`.
// Checks ordering, paging, search and errors, and records latency, page weight, texture loading and memory.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const json = async (path) => { const response = await fetch(base + path); assert.equal(response.status, 200, path); return response.json(); };
const timed = async (path, runs = 10) => {
  const times = [];
  let bytes = 0;
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    const body = await (await fetch(base + path)).text();
    times.push(performance.now() - start); bytes = body.length;
  }
  times.sort((a, b) => a - b);
  return { p50: Math.round(times[Math.floor(runs / 2)]), p95: Math.round(times[Math.ceil(runs * 0.95) - 1]), kb: Math.round(bytes / 1024) };
};
const report = {};

// The API: one gallery read and its pages agree, in a stable order.
const gallery = await json('/api/v1/gallery');
const pages = [];
for (let offset = 0; offset < gallery.total; offset += 100) pages.push(...(await json(`/api/v1/artworks?offset=${offset}&limit=100`)).items);
assert.equal(pages.length, gallery.total, 'paging returns every published work');
assert.equal(new Set(pages.map((work) => work.id)).size, pages.length, 'no work appears twice across pages');
assert.deepEqual(pages.slice(0, gallery.artworks.length).map((w) => w.id), gallery.artworks.map((w) => w.id), 'gallery and pages agree');
assert.deepEqual((await json('/api/v1/artworks?offset=0&limit=100')).items.map((w) => w.id), pages.slice(0, 100).map((w) => w.id), 'order is stable');
for (let i = 1; i < pages.length; i++) assert.ok(pages[i - 1].order <= pages[i].order, 'pages follow the collection order');
report.published = gallery.total;
report.gallery = await timed('/api/v1/gallery');
report.page24 = await timed('/api/v1/artworks?offset=0&limit=24');
report.page100 = await timed(`/api/v1/artworks?offset=${Math.max(0, gallery.total - 100)}&limit=100`);

const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const open = async (path) => {
  const page = await browser.newPage({ viewport: { width: 1366, height: 607 } });
  // GPU textures are not in the JS heap: count the live ones and their bytes by wrapping WebGL's texture calls.
  await page.addInitScript(() => {
    const live = new Map(), bound = new Map();
    window.__gpu = () => ({ textures: live.size, mb: Math.round([...live.values()].reduce((a, b) => a + b, 0) / 1048576) });
    for (const Context of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const proto = Context.prototype, create = proto.createTexture, remove = proto.deleteTexture, bind = proto.bindTexture;
      const image = proto.texImage2D, storage = proto.texStorage2D;
      proto.createTexture = function () { const texture = create.call(this); live.set(texture, 0); return texture; };
      proto.deleteTexture = function (texture) { live.delete(texture); return remove.call(this, texture); };
      proto.bindTexture = function (target, texture) { bound.set(this, texture); return bind.call(this, target, texture); };
      const size = (context, bytes) => { const texture = bound.get(context); if (live.has(texture)) live.set(texture, Math.max(live.get(texture), bytes)); };
      proto.texImage2D = function (...args) {
        const source = args.length === 6 ? args[5] : null, level = args[1];
        if (level === 0) size(this, source ? (source.width || source.videoWidth || 0) * (source.height || source.videoHeight || 0) * 4 : args[3] * args[4] * 4);
        return image.apply(this, args);
      };
      if (storage) proto.texStorage2D = function (target, levels, format, width, height) { size(this, width * height * 4 * (levels > 1 ? 1.33 : 1)); return storage.call(this, target, levels, format, width, height); };
    }
  });
  page.on('pageerror', (error) => errors.push(error.message.slice(0, 160)));
  // A crashed tab never answers again: stop at once and say how far the walk got.
  page.on('crash', () => { console.error('The tab crashed. Last progress:', JSON.stringify(report.progress?.at(-1) ?? null)); process.exit(2); });
  const textures = new Set();
  page.on('request', (request) => /\/media\/[^/]+\/texture/.test(request.url()) && textures.add(request.url()));
  const response = await page.goto(base + path, { waitUntil: 'load', timeout: 240000 });
  return { page, textures, html: Math.round((await response.text()).length / 1024) };
};
const heap = async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('Performance.enable');
  const { metrics } = await cdp.send('Performance.getMetrics');
  await cdp.detach();
  return Math.round(metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1048576);
};

// The catalog: every published work is listed, and a search finds one far down.
{
  const { page, html } = await open('/en/catalog');
  await page.locator('.catalog-work').first().waitFor({ timeout: 60000 });
  report.catalogHtmlKb = html;
  report.catalogTiles = await page.locator('.catalog-work').count();
  assert.equal(report.catalogTiles, gallery.total, 'the catalog lists every published work');
  const last = pages.at(-1);
  await page.getByRole('searchbox').fill(last.title);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.catalog-work').count(), 1, 'search finds the last work');
  report.catalogImagesLoaded = await page.evaluate(() => [...document.images].filter((image) => image.complete && image.naturalWidth).length);
  await page.close();
}

// The room: walk the whole wall and back three times, measuring frames, textures fetched and memory.
{
  const { page, textures } = await open('/en?room=gallery');
  await page.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 120000 }).catch(() => {});
  await page.locator('.room-cover').waitFor({ state: 'detached', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const surface = page.locator('.scene-surface');
  const box = await surface.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  report.roomStart = { heapMb: await heap(page), textures: textures.size, gpu: await page.evaluate(() => window.__gpu()) };
  // She walks at a walking pace, so each sweep goes on until no new painting has loaded for ten seconds.
  const sweep = async (direction, seconds) => {
    const frames = page.evaluate(() => { const box = { n: 0, start: performance.now() };
      const tick = () => { box.n++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.__frames = box; });
    await frames;
    let quiet = 0, seen = textures.size, elapsed = 0;
    while (seconds ? elapsed < seconds : quiet < 10 && elapsed < 240) {
      for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, direction * 600); await page.waitForTimeout(100); }
      elapsed++; quiet = textures.size === seen ? quiet + 1 : 0; seen = textures.size;
      if (elapsed % 10 === 0) {
        const step = { direction, elapsed, fetched: textures.size, gpu: await page.evaluate(() => window.__gpu()),
          heapMb: Math.round(await page.evaluate(() => performance.memory?.usedJSHeapSize ?? 0) / 1048576) };
        (report.progress ??= []).push(step);
        if (process.env.SCALE_VERBOSE) console.error(JSON.stringify(step));
      }
    }
    const fps = await page.evaluate(() => Math.round(window.__frames.n / ((performance.now() - window.__frames.start) / 1000)));
    return { fps, seconds: elapsed };
  };
  report.sweeps = [];
  let length = 0;
  for (let round = 0; round < Number(process.env.SCALE_ROUNDS || 2); round++) {
    const out = await sweep(1, length), back = await sweep(-1, out.seconds);
    length = out.seconds;
    report.sweeps.push({ out, back, heapMb: await heap(page), textures: textures.size, gpu: await page.evaluate(() => window.__gpu()) });
  }
  await page.close();
}
await browser.close();
assert.deepEqual(errors, [], 'no page errors');
// Paintings far behind her are released: back at the start, the GPU holds about what it held on arrival.
assert.ok(report.sweeps.at(-1).gpu.textures <= report.roomStart.gpu.textures + 20,
  `GPU textures stay bounded (${report.roomStart.gpu.textures} on arrival, ${report.sweeps.at(-1).gpu.textures} after walking)`);
console.log(JSON.stringify(report, null, 2));
const growth = report.sweeps.at(-1).heapMb - report.sweeps[0].heapMb;
console.log(`Heap change from the first to the third sweep: ${growth} MB. Textures fetched: ${report.sweeps.at(-1).textures} of ${gallery.total}.`);
