import assert from 'node:assert/strict';
// GALLERY_VERIFY_URL: server to check. EXPECT_SITE_URL: its SITE_URL. EXPECT_INDEXABLE=true: SITE_INDEXABLE is on.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const site = (process.env.EXPECT_SITE_URL || base).replace(/\/+$/, '');
const indexable = process.env.EXPECT_INDEXABLE === 'true';
const noindex = 'noindex, nofollow, noarchive';

async function page(path) {
  const response = await fetch(base + path, { redirect: 'manual' });
  assert.equal(response.status, 200, `${path} status`);
  return { html: await response.text(), robots: response.headers.get('x-robots-tag') };
}
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const attr = (tag, key) => tag?.match(new RegExp(`\\b${key}="([^"]*)"`, 'i'))?.[1]?.replace(/&amp;/g, '&');
const meta = (html, key, value) =>
  attr(tags(html, 'meta').find((t) => new RegExp(`\\b${key}="${value}"`, 'i').test(t)), 'content');
const canonical = (html) => attr(tags(html, 'link').find((t) => /rel="canonical"/i.test(t)), 'href');
const alternate = (html, lang) =>
  attr(tags(html, 'link').find((t) => /rel="alternate"/i.test(t) && new RegExp(`hreflang="${lang}"`, 'i').test(t)), 'href');
const jsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
function expectIndexing(path, view) {
  assert.equal(view.robots, indexable ? null : noindex, `${path} X-Robots-Tag`);
  assert.equal((meta(view.html, 'name', 'robots') ?? '').includes('noindex'), !indexable, `${path} robots meta`);
}

const gallery = await (await fetch(base + '/api/v1/gallery')).json();

const home = await page('/en');
assert.equal(canonical(home.html), `${site}/en`, 'home canonical');
assert.equal(alternate(home.html, 'en'), `${site}/en`);
assert.equal(alternate(home.html, 'ar'), `${site}/ar`);
assert.equal(alternate(home.html, 'x-default'), `${site}/en`);
assert.equal(meta(home.html, 'property', 'og:locale'), 'en_US');
assert(jsonLd(home.html).some((d) => d['@graph']?.some((n) => n['@type'] === 'WebSite')), 'home WebSite JSON-LD');
assert(home.html.includes('href="/en/catalog"'), 'home links to the catalog');
expectIndexing('/en', home);

const catalog = await page('/ar/catalog');
assert.match(catalog.html, /<title>المجموعة · أمل<\/title>/, 'Arabic catalog title');
assert.equal(canonical(catalog.html), `${site}/ar/catalog`, 'catalog canonical');
assert.equal(meta(catalog.html, 'property', 'og:locale'), 'ar_AR');
const list = jsonLd(catalog.html).find((d) => d['@type'] === 'CollectionPage');
assert.equal(list?.mainEntity.itemListElement.length, gallery.artworks.length, 'catalog ItemList');
expectIndexing('/ar/catalog', catalog);

const art = gallery.artworks[0];
const detail = await page(`/en/gallery/${art.slug}`);
assert.equal(meta(detail.html, 'property', 'og:image'), `${site}${art.image.detail}`, 'painting preview image');
assert.equal(meta(detail.html, 'name', 'twitter:card'), 'summary_large_image');
const work = jsonLd(detail.html).find((d) => [].concat(d['@type']).includes('VisualArtwork'));
assert(work, 'artwork JSON-LD');
if (art.sample) {
  assert.equal(work.offers, undefined, 'sample study has no offer');
  assert(meta(detail.html, 'name', 'robots').includes('noindex'), 'sample study stays out of search');
} else {
  assert.equal(work.offers.price, art.price, 'offer price');
  expectIndexing(`/en/gallery/${art.slug}`, detail);
}

const robotsTxt = await (await fetch(base + '/robots.txt')).text();
if (indexable) {
  assert(robotsTxt.includes(`Sitemap: ${site}/sitemap.xml`), 'robots.txt names the sitemap');
  assert(!/^Disallow: \/$/m.test(robotsTxt), 'robots.txt allows crawling');
  assert(/^Disallow: \/en\/admin$/m.test(robotsTxt), 'robots.txt keeps the artist space out');
} else {
  assert(/^Disallow: \/$/m.test(robotsTxt), 'robots.txt blocks crawling before launch');
}

const sitemap = await (await fetch(base + '/sitemap.xml')).text();
for (const path of ['/en', '/ar', '/en/catalog', '/ar/catalog'])
  assert(sitemap.includes(`<loc>${site}${path}</loc>`), `sitemap lists ${path}`);
assert(/hreflang="x-default"/.test(sitemap), 'sitemap has language alternates');
for (const each of gallery.artworks)
  assert.equal(sitemap.includes(`/gallery/${each.slug}<`), !each.sample, `sitemap and ${each.slug}`);

const admin = await fetch(base + '/en/admin', { redirect: 'manual' });
assert.equal(admin.headers.get('x-robots-tag'), noindex, 'artist space is never indexed');

console.log(`SEO verified at ${base} (indexable: ${indexable})`);
