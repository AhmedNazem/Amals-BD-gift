import assert from 'node:assert/strict';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';

async function get(path, headers = {}) {
  return fetch(base + path, { redirect: 'manual', headers });
}
async function expectRedirect(path, location, headers) {
  const response = await get(path, headers);
  assert.equal(response.status, 307, `${path} status`);
  const target = new URL(response.headers.get('location'), base);
  assert.equal(target.pathname + target.search, location, `${path} location`);
}
async function expectHtml(path, lang, dir) {
  const response = await get(path);
  assert.equal(response.status, 200, `${path} status`);
  const html = await response.text();
  assert.match(html, new RegExp(`<html[^>]*lang="${lang}"[^>]*dir="${dir}"`), `${path} html attributes`);
}

await expectRedirect('/', '/en');
await expectRedirect('/catalog', '/en/catalog');
await expectRedirect('/?room=gallery', '/en?room=gallery');
await expectRedirect('/admin', '/en/admin');
await expectRedirect('/', '/ar', { cookie: 'NEXT_LOCALE=ar' });
await expectRedirect('/fr/catalog', '/en/fr/catalog');
await expectRedirect('/', '/ar', { 'accept-language': 'ar-IQ,ar;q=0.9,en;q=0.8' });
await expectRedirect('/catalog', '/en/catalog', { 'accept-language': 'fr-FR,fr;q=0.9' });
await expectRedirect('/', '/en', { 'accept-language': 'ar', cookie: 'NEXT_LOCALE=en' });
const detected = await get('/', { 'accept-language': 'ar' });
assert.match(detected.headers.get('vary') ?? '', /Accept-Language/i, 'redirect varies by language');
const remembered = await get('/ar/catalog');
assert.match(remembered.headers.get('set-cookie') ?? '', /NEXT_LOCALE=ar/, 'Arabic page remembers Arabic');
const unchanged = await get('/en/catalog', { cookie: 'NEXT_LOCALE=en' });
assert.equal(unchanged.headers.get('set-cookie'), null, 'no cookie when the language is already remembered');

await expectHtml('/en', 'en', 'ltr');
await expectHtml('/ar', 'ar', 'rtl');
await expectHtml('/en/catalog', 'en', 'ltr');
await expectHtml('/ar/catalog', 'ar', 'rtl');

const gallery = await (await get('/api/v1/gallery')).json();
const slug = gallery.artworks[0]?.slug;
assert(slug, 'at least one published artwork');
await expectRedirect(`/gallery/${slug}`, `/en/gallery/${slug}`);
await expectHtml(`/ar/gallery/${slug}`, 'ar', 'rtl');

assert.equal((await get('/en/no-such-wall')).status, 404, 'unknown page');
assert.equal((await get('/en/gallery/no-such-work')).status, 404, 'unknown artwork');
assert.equal((await get('/favicon.svg')).status, 200, 'static file untouched');
assert.equal((await get('/api/v1/gallery')).status, 200, 'API untouched');
assert.equal((await get('/artist-status')).status, 200, 'status route untouched');

console.log('Language routing verified at', base);
