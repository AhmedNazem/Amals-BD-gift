// Round 5: many visitors at once while the artist uploads, saves and publishes, against the local gallery only.
// Records latency, errors and bytes; checks conflicting writes are refused rather than lost, and visitors never fail.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { signInWithEmailCode } from './verification/email-code.mjs';

const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
// Visitors can be sent to a production build (next start) while the artist works through the gallery at `base`.
const visitorBase = process.env.VISITOR_URL || base;
if (![base, visitorBase].every((url) => ['127.0.0.1', 'localhost'].includes(new URL(url).hostname)))
  throw new Error('Run the concurrency check against a local gallery.');
const visits = Number(process.env.VISITS || 200), parallel = Number(process.env.PARALLEL || 40);
const email = (await readFile(process.env.GALLERY_VERIFY_OWNER_FILE || '.data/owner-access.txt', 'utf8')).match(/^Email: (.+)$/m)[1];
const stats = { requests: 0, errors: [], bytes: 0, times: [], kinds: {} }, marks = [];
let started = performance.now();
const get = async (path) => {
  const start = performance.now();
  try {
    const response = await fetch(visitorBase + path);
    const body = Buffer.from(await response.arrayBuffer());
    const took = performance.now() - start, kind = path.includes('/media/') ? 'image' : path.startsWith('/api/') ? 'gallery' : 'page';
    stats.times.push(took); (stats.kinds[kind] ??= []).push(took); stats.requests++; stats.bytes += body.length;
    if (!response.ok) { stats.errors.push(`${response.status} ${path}`); marks.push([`${response.status} ${path}`, performance.now() - started]); }
    return { response, body };
  } catch (error) {
    const what = `${error.cause?.code || error.cause?.message || error.message} ${path}`;
    stats.errors.push(what); marks.push([what, performance.now() - started]); return null;
  }
};
const visit = async () => {
  const gallery = await get('/api/v1/gallery');
  await get('/en');
  const works = gallery?.response.ok ? JSON.parse(gallery.body).artworks : [];
  await Promise.all(works.slice(0, 3).map((work) => get(new URL(work.image.texture, base).pathname)));
};
const crowd = async () => {
  let begun = 0;
  await Promise.all(Array.from({ length: parallel }, async () => { while (begun++ < visits) await visit(); }));
};

// The artist signs in once, through the local test inbox.
const browser = await chromium.launch({ channel: 'chrome' });
// Sign-in codes are limited to a few a minute, so a session from an earlier run is reused while it lasts.
const sessionFile = '.data/verify-session.json';
const saved = await readFile(sessionFile, 'utf8').then(JSON.parse).catch(() => undefined);
const context = await browser.newContext({ storageState: saved });
const page = await context.newPage();
await page.addLocatorHandler(page.locator('.note-later'), async (button) => { await button.click(); });
if ((await page.request.get(`${base}/api/v1/admin/session`)).status() !== 200) {
  await signInWithEmailCode(page, base, email);
  await writeFile(sessionFile, JSON.stringify(await context.storageState()));
}
const api = (method, path, data) => page.request.fetch(`${base}/api/v1/admin/${path}`, { method, data, headers: { Origin: base } });
const json = async (response, label) => {
  const text = await response.text();
  try { return JSON.parse(text); } catch { throw new Error(`${label}: ${response.status()} ${text.slice(0, 120)}`); }
};
const list = async () => (await json(await api('GET', 'artworks'), 'list')).items;
const before = await list();
const work = before.find((item) => item.status === 'PUBLISHED');
assert.ok(work, 'a published painting to work with');

started = performance.now();
const [, races] = await Promise.all([crowd(), (async () => {
  const out = {};
  // Two saves of the same revision at once: one lands, the other is refused, never both.
  const saves = await Promise.all([1, 2].map(() => api('PATCH', `artworks/${work.id}`, { ...work, revision: work.revision })));
  out.saves = saves.map((response) => response.status()).sort();
  // A save and a publication racing on the next revision: one wins, the other is told it changed.
  const now = (await list()).find((item) => item.id === work.id);
  const mixed = await Promise.all([api('PATCH', `artworks/${work.id}`, { ...now, revision: now.revision }),
    api('POST', `artworks/${work.id}/publication`, { revision: now.revision, publish: true })]);
  out.mixed = mixed.map((response) => response.status()).sort();
  // Five uploads at once, each processed into its own image.
  const bytes = await readFile('assets/studies/rose-study.png');
  out.uploads = await Promise.all([1, 2, 3, 4, 5].map(async () => {
    const ticket = await json(await api('POST', 'uploads', { contentType: 'image/png' }), 'upload ticket');
    // Playwright's multipart sender; Node's own FormData body is refused by the local storage server.
    const sent = await page.request.post(ticket.url, { multipart: { ...ticket.fields, file: { name: 'study.png', mimeType: 'image/png', buffer: bytes } } });
    marks.push([`upload sent ${sent.status()}`, performance.now() - started]);
    const done = await api('POST', `uploads/${ticket.id}/complete`);
    marks.push([`upload ready ${done.status()}`, performance.now() - started]);
    return { id: ticket.id, stored: sent.ok(), ready: done.ok() };
  }));
  // Taking a painting down and putting it back while visitors keep arriving.
  let current = (await list()).find((item) => item.id === work.id);
  out.unpublish = (await api('POST', `artworks/${work.id}/publication`, { revision: current.revision, publish: false })).status();
  current = (await list()).find((item) => item.id === work.id);
  out.republish = (await api('POST', `artworks/${work.id}/publication`, { revision: current.revision, publish: true })).status();
  return out;
})()]);
const seconds = (performance.now() - started) / 1000;
const after = await list();
await browser.close();

// While the check has one painting taken down, its image is private: a 404 for that image alone is the intended answer.
const hidden = (error) => error.startsWith('404 ') && error.includes(`/media/${work.image.id}/`);
stats.times.sort((a, b) => a - b);
const pick = (list, share) => Math.round(list[Math.min(list.length - 1, Math.floor(list.length * share))]);
const at = (share) => pick(stats.times, share);
const byKind = Object.fromEntries(Object.entries(stats.kinds).map(([kind, list]) => (list.sort((a, b) => a - b), [kind, { p50: pick(list, 0.5), p95: pick(list, 0.95) }])));
if (process.env.VERBOSE) console.log(marks.filter(([what]) => !what.includes(`/media/${work.image.id}/`)).map(([what, when]) => `${(when / 1000).toFixed(1)}s ${what}`).join('\n'));
console.log(JSON.stringify({ visitors: visitorBase, visits, parallel, seconds: Math.round(seconds), requests: stats.requests,
  perSecond: Math.round(stats.requests / seconds), p50: at(0.5), p95: at(0.95), max: at(1), byKind, mb: Math.round(stats.bytes / 1048576),
  errors: stats.errors.length, takenDown: stats.errors.filter(hidden).length, errorSamples: [...new Set(stats.errors)].slice(0, 6), races }, null, 2));
assert.deepEqual(stats.errors.filter((error) => !hidden(error)), [], 'no visitor request failed');
assert.deepEqual(races.saves, [200, 409], 'of two saves on one revision, exactly one lands');
assert.ok(races.mixed.includes(409) && races.mixed.filter((status) => status < 300).length === 1, 'a save and a publication cannot both land on one revision');
assert.ok(races.uploads.every((upload) => upload.stored && upload.ready), 'every upload is stored and processed');
assert.equal(new Set(races.uploads.map((upload) => upload.id)).size, 5, 'each upload is its own image');
assert.deepEqual([races.unpublish, races.republish], [201, 201], 'taking down and putting back both succeed');
assert.deepEqual(after.map((item) => [item.id, item.status]), before.map((item) => [item.id, item.status]), 'every painting is left as it was');
console.log('Concurrency check passed.');
