# SEO Metadata Implementation Plan (Phase 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every public page in both languages the metadata search engines and social apps read: translated titles and descriptions, canonical and hreflang links, share previews with the painting, structured data, a sitemap and robots rules, all behind one launch switch that stays off until the owner approves the reveal.

**Architecture:** Two pure, unit-tested modules hold the logic: `lib/seo.ts` (site address, indexing switch, alternates, social previews, sitemap entries) and `lib/structured-data.ts` (JSON-LD builders). Pages call them from `generateMetadata` and render JSON-LD with a small server component. The `X-Robots-Tag` header moves from `next.config.ts` (fixed at build time) into `proxy.ts` (read at run time), so flipping `SITE_INDEXABLE` needs no rebuild.

**Tech Stack:** Next.js 16.4 Metadata API, `robots.ts` and `sitemap.ts` file conventions, schema.org JSON-LD, i18next, Vitest.

Parent plan: [2026-12-05-i18n-seo.md](2026-12-05-i18n-seo.md), Phase 2.

---

## Decisions

1. **One launch switch, off by default.** `SITE_INDEXABLE=true` on the Next.js process allows indexing. Until then every response carries `noindex`, the metadata says `noindex`, and `robots.txt` blocks crawling. The artist space, sign-in API, admin API and `/artist-status` stay `noindex` permanently. This is separate from the API's `REVEAL_PUBLISHED`, so the site can be shared privately by link before it is opened to search engines.
2. **Sample studies never appear as for sale.** The three generated studies (`sample: true`) are left out of the sitemap, get `noindex` once the site is indexable, and their structured data has no price offer. Real works get `Product` + `VisualArtwork` structured data with an `Offer` (price, currency, in stock), which is what Google uses for price snippets.
3. **Paintings stay discoverable in image search.** `robots.txt` blocks only `/api/auth/` and `/api/v1/admin/`, never `/api/v1/media/`, which serves the published images.
4. **No extra home-page links.** The server-rendered home page already links to `/[lang]/catalog`, and the catalog links to every work, so crawlers reach everything; the sitemap lists every work as well. The parent plan's "crawlable links on the home page" step is dropped.
5. **The web app needs its own environment.** Next.js does not read the repository-root `.env`. `SITE_URL` (public origin, default `http://127.0.0.1:3000`) and `SITE_INDEXABLE` must be set on the Next.js runtime.

## Files

| File | Status | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/seo.ts` | Create | `siteUrl`, `isIndexable`, `robotsMeta`, `robotsHeader`, `pick`, `summarize`, `languageAlternates`, `socialFor`, `sitemapEntries` |
| `apps/web/src/lib/structured-data.ts` | Create | `serializeJsonLd`, `artworkStructuredData`, `collectionStructuredData`, `siteStructuredData` |
| `apps/web/src/components/json-ld.tsx` | Create | Renders one JSON-LD `<script>` |
| `apps/web/src/app/robots.ts` | Create | `/robots.txt` from the switch |
| `apps/web/src/app/sitemap.ts` | Create | `/sitemap.xml` with language alternates |
| `apps/web/src/i18n/locales/{en,ar}/common.json` | Modify | Site name, artist name, catalog title/description, artwork fallback title |
| `apps/web/src/proxy.ts` | Modify | Sets `X-Robots-Tag` at run time |
| `apps/web/next.config.ts` | Modify | Drops the build-time `X-Robots-Tag` header |
| `apps/web/src/app/[lang]/layout.tsx` | Modify | `metadataBase`, switch-driven robots, default social preview |
| `apps/web/src/app/[lang]/page.tsx` | Modify | Home alternates and site JSON-LD |
| `apps/web/src/app/[lang]/catalog/page.tsx` | Modify | Translated metadata, alternates, social preview, collection JSON-LD |
| `apps/web/src/app/[lang]/gallery/[slug]/page.tsx` | Modify | Translated metadata, alternates, painting preview, artwork JSON-LD |
| `tests/seo.test.ts`, `tests/structured-data.test.ts` | Create | Unit tests |
| `scripts/verify-seo.mjs` | Create | HTTP checks of the rendered tags, robots and sitemap in both switch states |

`lib/seo.ts` and `lib/structured-data.ts` import `./locale` with a relative path, because Vitest does not resolve the `@/` alias.

---

### Task 1: SEO helpers

**Files:**
- Create: `apps/web/src/lib/seo.ts`
- Test: `tests/seo.test.ts`

- [x] **Step 1: Branch**

Work on `seo-metadata` (created from `main` with this plan as its first commit):

```bash
git switch seo-metadata
```

- [x] **Step 2: Write the failing test**

`tests/seo.test.ts`:

```ts
import { afterEach, describe, expect, it } from 'vitest';
import {
  isIndexable,
  languageAlternates,
  pick,
  robotsHeader,
  robotsMeta,
  siteUrl,
  sitemapEntries,
  socialFor,
  summarize,
} from '../apps/web/src/lib/seo';

const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
});

const noindex = 'noindex, nofollow, noarchive';

describe('siteUrl', () => {
  it('defaults to the local preview', () => {
    delete process.env.SITE_URL;
    expect(siteUrl()).toBe('http://127.0.0.1:3000');
  });
  it('uses SITE_URL without a trailing slash', () => {
    process.env.SITE_URL = 'https://amal.art/';
    expect(siteUrl()).toBe('https://amal.art');
  });
});

describe('indexing switch', () => {
  it('is off unless SITE_INDEXABLE is exactly "true"', () => {
    delete process.env.SITE_INDEXABLE;
    expect(isIndexable()).toBe(false);
    expect(robotsMeta()).toEqual({ index: false, follow: false });
    process.env.SITE_INDEXABLE = 'yes';
    expect(isIndexable()).toBe(false);
    process.env.SITE_INDEXABLE = 'true';
    expect(isIndexable()).toBe(true);
    expect(robotsMeta()).toEqual({ index: true, follow: true });
  });
  it('keeps private paths out of search even when indexable', () => {
    for (const path of ['/en/admin', '/ar/admin/room-preview', '/api/auth/session', '/api/v1/admin/letter', '/artist-status'])
      expect(robotsHeader(path, true), path).toBe(noindex);
  });
  it('lets public paths through only when indexable', () => {
    for (const path of ['/en', '/ar/catalog', '/en/gallery/a-rose', '/api/v1/media/x/detail', '/en/administration']) {
      expect(robotsHeader(path, true), path).toBeNull();
      expect(robotsHeader(path, false), path).toBe(noindex);
    }
  });
});

describe('pick', () => {
  it('uses Arabic text when present, English otherwise', () => {
    expect(pick('ar', 'Rose', 'وردة')).toBe('وردة');
    expect(pick('ar', 'Rose', '  ')).toBe('Rose');
    expect(pick('ar', 'Rose', undefined)).toBe('Rose');
    expect(pick('en', 'Rose', 'وردة')).toBe('Rose');
  });
});

describe('summarize', () => {
  it('collapses whitespace and keeps short text', () => {
    expect(summarize('  A   quiet\nroom ')).toBe('A quiet room');
  });
  it('cuts long text at a word boundary within the limit', () => {
    const result = summarize('word '.repeat(60), 50);
    expect(result.length).toBeLessThanOrEqual(50);
    expect(result.endsWith('…')).toBe(true);
    expect(result).not.toMatch(/\s…$/);
  });
});

describe('languageAlternates', () => {
  it('points canonical at this language and lists both plus x-default', () => {
    expect(languageAlternates('ar', '/catalog')).toEqual({
      canonical: '/ar/catalog',
      languages: { en: '/en/catalog', ar: '/ar/catalog', 'x-default': '/en/catalog' },
    });
  });
});

describe('socialFor', () => {
  it('describes the page for Open Graph and X', () => {
    const image = { url: '/api/v1/media/1/detail', alt: 'وردة' };
    const social = socialFor('ar', { title: 'وردة', description: 'لوحة', path: '/gallery/rose', image }, 'أمل');
    expect(social.openGraph).toMatchObject({
      locale: 'ar_AR',
      alternateLocale: ['en_US'],
      url: '/ar/gallery/rose',
      siteName: 'أمل',
      images: [image],
    });
    expect(social.twitter).toMatchObject({ card: 'summary_large_image', images: ['/api/v1/media/1/detail'] });
    expect(socialFor('en', { title: 'A', description: 'B', path: '/' }, 'Amal').twitter.card).toBe('summary');
  });
});

describe('sitemapEntries', () => {
  it('lists both languages of home, catalog and every non-sample work', () => {
    const entries = sitemapEntries('https://amal.art', [
      { slug: 'rose', sample: false },
      { slug: 'study', sample: true },
    ]);
    expect(entries.map((entry) => entry.url)).toEqual([
      'https://amal.art/en',
      'https://amal.art/ar',
      'https://amal.art/en/catalog',
      'https://amal.art/ar/catalog',
      'https://amal.art/en/gallery/rose',
      'https://amal.art/ar/gallery/rose',
    ]);
    expect(entries[5].alternates.languages).toEqual({
      en: 'https://amal.art/en/gallery/rose',
      ar: 'https://amal.art/ar/gallery/rose',
      'x-default': 'https://amal.art/en/gallery/rose',
    });
  });
});
```

- [x] **Step 3: Run it and watch it fail**

Run: `npx vitest run tests/seo.test.ts`
Expected: FAIL, `../apps/web/src/lib/seo` cannot be resolved.

- [x] **Step 4: Implement**

`apps/web/src/lib/seo.ts`:

```ts
import type { Artwork } from '@amal/shared';
import { localePath, locales, type Locale } from './locale';

const localSite = 'http://127.0.0.1:3000';
const noindex = 'noindex, nofollow, noarchive';
const privatePath = /^\/(?:(?:en|ar)\/admin(?:\/|$)|api\/auth(?:\/|$)|api\/v1\/admin(?:\/|$)|artist-status$)/;
const ogLocales: Record<Locale, string> = { en: 'en_US', ar: 'ar_AR' };

/** Public origin of the site, from SITE_URL on the Next.js runtime. */
export function siteUrl(): string {
  return (process.env.SITE_URL || localSite).replace(/\/+$/, '');
}

/** Search engines may index public pages only when SITE_INDEXABLE is exactly "true". */
export function isIndexable(): boolean {
  return process.env.SITE_INDEXABLE === 'true';
}

export function robotsMeta(): { index: boolean; follow: boolean } {
  const allowed = isIndexable();
  return { index: allowed, follow: allowed };
}

/** X-Robots-Tag value for a response, or null when the page may be indexed. */
export function robotsHeader(pathname: string, indexable = isIndexable()): string | null {
  return indexable && !privatePath.test(pathname) ? null : noindex;
}

/** Arabic text when this is the Arabic page and a translation exists; English otherwise. */
export function pick(locale: Locale, english: string, arabic: string | null | undefined): string {
  return locale === 'ar' && arabic?.trim() ? arabic : english;
}

/** One-line description no longer than `max` characters, cut at a word boundary. */
export function summarize(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, '') + '…';
}

/** Canonical URL for this language plus hreflang links for both and x-default (English). */
export function languageAlternates(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: { en: localePath('en', path), ar: localePath('ar', path), 'x-default': localePath('en', path) },
  };
}

type SocialPage = { title: string; description: string; path: string; image?: { url: string; alt: string } };

/** Open Graph and X (Twitter) card metadata for one page. Relative URLs resolve against metadataBase. */
export function socialFor(locale: Locale, page: SocialPage, siteName: string) {
  const images = page.image ? [page.image] : undefined;
  return {
    openGraph: {
      type: 'website' as const,
      siteName,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((other) => other !== locale).map((other) => ogLocales[other]),
      title: page.title,
      description: page.description,
      url: localePath(locale, page.path),
      images,
    },
    twitter: {
      card: images ? ('summary_large_image' as const) : ('summary' as const),
      title: page.title,
      description: page.description,
      images: images?.map((image) => image.url),
    },
  };
}

/** Sitemap rows: home, catalog and each real (non-sample) work, in both languages. */
export function sitemapEntries(site: string, artworks: Pick<Artwork, 'slug' | 'sample'>[]) {
  const paths = ['/', '/catalog', ...artworks.filter((art) => !art.sample).map((art) => `/gallery/${art.slug}`)];
  return paths.flatMap((path) => {
    const languages = {
      en: site + localePath('en', path),
      ar: site + localePath('ar', path),
      'x-default': site + localePath('en', path),
    };
    return locales.map((locale) => ({ url: site + localePath(locale, path), alternates: { languages } }));
  });
}
```

- [x] **Step 5: Run the test and watch it pass**

Run: `npx vitest run tests/seo.test.ts`
Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add apps/web/src/lib/seo.ts tests/seo.test.ts
git commit -m "Add SEO helpers for alternates, social previews, robots and sitemap"
```

---

### Task 2: Structured data

**Files:**
- Create: `apps/web/src/lib/structured-data.ts`, `apps/web/src/components/json-ld.tsx`
- Test: `tests/structured-data.test.ts`

- [x] **Step 1: Write the failing test**

`tests/structured-data.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import type { Artwork } from '@amal/shared';
import {
  artworkStructuredData,
  collectionStructuredData,
  serializeJsonLd,
  siteStructuredData,
} from '../apps/web/src/lib/structured-data';

const site = 'https://amal.art';

function artwork(overrides: Partial<Artwork> = {}): Artwork {
  return {
    id: '1',
    slug: 'a-rose',
    title: 'A rose',
    titleAr: 'وردة',
    alt: 'A rose drawing',
    altAr: 'رسم وردة',
    description: 'Graphite rose.',
    descriptionAr: '',
    medium: 'Graphite',
    mediumAr: 'رصاص',
    dimensions: '30 × 40 cm',
    price: '180',
    currency: 'USD',
    order: 0,
    motif: 'rose',
    sample: false,
    image: { id: 'i', width: 1000, height: 1400, thumbnail: '/t', texture: '/x', detail: '/api/v1/media/i/detail' },
    ...overrides,
  };
}

describe('serializeJsonLd', () => {
  it('escapes < so data cannot close the script tag', () => {
    expect(serializeJsonLd({ name: '</script><b>' })).toBe('{"name":"\\u003c/script>\\u003cb>"}');
  });
});

describe('artworkStructuredData', () => {
  it('offers a real work for sale at its page URL', () => {
    const data = artworkStructuredData(artwork(), 'en', site, 'Amal');
    expect(data['@type']).toEqual(['VisualArtwork', 'Product']);
    expect(data.url).toBe('https://amal.art/en/gallery/a-rose');
    expect(data.image).toBe('https://amal.art/api/v1/media/i/detail');
    expect(data.offers).toEqual({
      '@type': 'Offer',
      url: 'https://amal.art/en/gallery/a-rose',
      price: '180',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    });
    expect(data.creator).toEqual({ '@type': 'Person', '@id': 'https://amal.art/#artist', name: 'Amal' });
  });
  it('never offers a sample study', () => {
    const data = artworkStructuredData(artwork({ sample: true }), 'en', site, 'Amal');
    expect(data['@type']).toBe('VisualArtwork');
    expect(data.offers).toBeUndefined();
  });
  it('uses Arabic fields with English fallback', () => {
    const data = artworkStructuredData(artwork(), 'ar', site, 'أمل');
    expect(data.name).toBe('وردة');
    expect(data.artMedium).toBe('رصاص');
    expect(data.description).toBe('Graphite rose.');
    expect(data.url).toBe('https://amal.art/ar/gallery/a-rose');
  });
});

describe('collectionStructuredData', () => {
  it('lists works in order with localized URLs', () => {
    const works = [artwork(), artwork({ slug: 'b', title: 'B', titleAr: '' })];
    const data = collectionStructuredData(works, 'ar', site, 'المجموعة');
    expect(data.url).toBe('https://amal.art/ar/catalog');
    expect(data.mainEntity.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, url: 'https://amal.art/ar/gallery/a-rose', name: 'وردة' },
      { '@type': 'ListItem', position: 2, url: 'https://amal.art/ar/gallery/b', name: 'B' },
    ]);
  });
});

describe('siteStructuredData', () => {
  it('names the site and the artist', () => {
    expect(siteStructuredData('en', site, 'Amal', 'Amal')['@graph']).toEqual([
      { '@type': 'WebSite', '@id': 'https://amal.art/#website', url: 'https://amal.art/en', name: 'Amal', inLanguage: 'en' },
      { '@type': 'Person', '@id': 'https://amal.art/#artist', name: 'Amal', url: 'https://amal.art/en' },
    ]);
  });
});
```

- [x] **Step 2: Run it and watch it fail**

Run: `npx vitest run tests/structured-data.test.ts`
Expected: FAIL, `../apps/web/src/lib/structured-data` cannot be resolved.

- [x] **Step 3: Implement the builders**

`apps/web/src/lib/structured-data.ts`:

```ts
import type { Artwork } from '@amal/shared';
import { localePath, type Locale } from './locale';
import { pick } from './seo';

const context = 'https://schema.org';

/** JSON for a <script type="application/ld+json">, with < escaped so content cannot end the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** A painting page. Real works are also a Product with an Offer; sample studies are never offered. */
export function artworkStructuredData(art: Artwork, locale: Locale, site: string, artist: string) {
  const url = site + localePath(locale, `/gallery/${art.slug}`);
  return {
    '@context': context,
    '@type': art.sample ? 'VisualArtwork' : ['VisualArtwork', 'Product'],
    '@id': url,
    url,
    name: pick(locale, art.title, art.titleAr),
    description: pick(locale, art.description, art.descriptionAr) || undefined,
    image: site + art.image.detail,
    inLanguage: locale,
    artMedium: pick(locale, art.medium, art.mediumAr) || undefined,
    creator: { '@type': 'Person', '@id': `${site}/#artist`, name: artist },
    offers: art.sample
      ? undefined
      : {
          '@type': 'Offer',
          url,
          price: art.price,
          priceCurrency: art.currency,
          availability: 'https://schema.org/InStock',
        },
  };
}

/** The catalog page as an ordered list of works. */
export function collectionStructuredData(artworks: Artwork[], locale: Locale, site: string, name: string) {
  return {
    '@context': context,
    '@type': 'CollectionPage',
    name,
    url: site + localePath(locale, '/catalog'),
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: artworks.map((art, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: site + localePath(locale, `/gallery/${art.slug}`),
        name: pick(locale, art.title, art.titleAr),
      })),
    },
  };
}

/** The site and its artist, referenced by @id from each artwork. */
export function siteStructuredData(locale: Locale, site: string, siteName: string, artist: string) {
  const url = site + localePath(locale, '/');
  return {
    '@context': context,
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}/#website`, url, name: siteName, inLanguage: locale },
      { '@type': 'Person', '@id': `${site}/#artist`, name: artist, url },
    ],
  };
}
```

- [x] **Step 4: Add the renderer**

`apps/web/src/components/json-ld.tsx`:

```tsx
import { serializeJsonLd } from '@/lib/structured-data';

/** One schema.org block. Server component: the JSON is in the HTML crawlers receive. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
```

- [x] **Step 5: Run the tests and watch them pass**

Run: `npx vitest run tests/structured-data.test.ts && npm run typecheck -w @amal/web`
Expected: PASS, no type errors.

- [x] **Step 6: Commit**

```bash
git add apps/web/src/lib/structured-data.ts apps/web/src/components/json-ld.tsx tests/structured-data.test.ts
git commit -m "Add schema.org structured data for the site, catalog and artworks"
```

---

### Task 3: Strings the metadata needs

**Files:**
- Modify: `apps/web/src/i18n/locales/en/common.json`, `apps/web/src/i18n/locales/ar/common.json`

- [x] **Step 1: Replace `en/common.json`**

```json
{
  "meta": {
    "title": "Amal · A room for art",
    "titleTemplate": "%s · Amal",
    "description": "A quiet place for things that bloom. Explore Amal’s virtual atelier and collection.",
    "siteName": "Amal"
  },
  "artist": {
    "name": "Amal"
  },
  "catalog": {
    "title": "The collection",
    "description": "Every painting by Amal in one place, with sizes, prices and a direct way to enquire."
  },
  "artwork": {
    "fallbackTitle": "Artwork"
  }
}
```

- [x] **Step 2: Replace `ar/common.json`** (wording for the owner to confirm)

```json
{
  "meta": {
    "title": "أمل · غرفة للفن",
    "titleTemplate": "%s · أمل",
    "description": "مكان هادئ للأشياء التي تُزهر. تجوّلوا في مرسم أمل الافتراضي واكتشفوا أعمالها.",
    "siteName": "أمل"
  },
  "artist": {
    "name": "أمل"
  },
  "catalog": {
    "title": "المجموعة",
    "description": "جميع لوحات أمل في مكان واحد، مع المقاسات والأسعار وطريقة مباشرة للاستفسار."
  },
  "artwork": {
    "fallbackTitle": "عمل فني"
  }
}
```

- [x] **Step 3: Parity test and commit**

Run: `npx vitest run tests/i18n-resources.test.ts`
Expected: PASS (same keys, none empty).

```bash
git add apps/web/src/i18n/locales
git commit -m "Add site, artist and catalog strings for page metadata"
```

---

### Task 4: One run-time indexing switch

**Files:**
- Modify: `apps/web/src/proxy.ts`, `apps/web/next.config.ts`, `apps/web/src/app/[lang]/layout.tsx`
- Create: `apps/web/src/app/robots.ts`

- [x] **Step 1: Proxy sets `X-Robots-Tag`**

Replace `apps/web/src/proxy.ts` with:

```ts
import { NextResponse, type NextRequest } from 'next/server';
import { localeCookie, localePath, needsLocale, preferredLocale } from '@/lib/locale';
import { robotsHeader } from '@/lib/seo';

export function proxy(request: NextRequest) {
  const expected = process.env.EDGE_ORIGIN_SECRET;
  if (expected && request.headers.get('x-amal-origin') !== expected)
    return new NextResponse('Origin access is restricted.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  const { pathname } = request.nextUrl;
  let response = NextResponse.next();
  if (needsLocale(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferredLocale(request.cookies.get(localeCookie)?.value), pathname);
    response = NextResponse.redirect(url, 307);
  }
  const robots = robotsHeader(pathname);
  if (robots) response.headers.set('X-Robots-Tag', robots);
  return response;
}
export const config = { matcher: '/:path*' };
```

- [x] **Step 2: Drop the build-time header**

In `apps/web/next.config.ts`, delete this line from `headers()`:

```ts
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
```

`Referrer-Policy` and `X-Content-Type-Options` stay.

- [x] **Step 3: robots.txt**

`apps/web/src/app/robots.ts`:

```ts
import type { MetadataRoute } from 'next';
import { isIndexable, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/en/admin', '/ar/admin', '/api/auth/', '/api/v1/admin/', '/artist-status'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
```

- [x] **Step 4: Layout metadata**

In `apps/web/src/app/[lang]/layout.tsx`, add `import { robotsMeta, siteUrl, socialFor } from '@/lib/seo';` and replace `generateMetadata` with:

```tsx
export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getTranslation(lang);
  const title = t('meta.title');
  const description = t('meta.description');
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: t('meta.titleTemplate') },
    description,
    robots: robotsMeta(),
    icons: { icon: '/favicon.svg' },
    ...socialFor(lang, { title, description, path: '/' }, t('meta.siteName')),
  };
}
```

The artist page keeps its own `robots: { index: false, follow: false }`.

- [x] **Step 5: Checks and commit**

Run: `npm run typecheck && npm run lint && npm test`
Expected: all pass.

```bash
git add apps/web/src/proxy.ts apps/web/next.config.ts apps/web/src/app/robots.ts "apps/web/src/app/[lang]/layout.tsx"
git commit -m "Control search indexing with one run-time switch"
```

---

### Task 5: Page metadata and structured data

**Files:**
- Modify: `apps/web/src/app/[lang]/page.tsx`, `apps/web/src/app/[lang]/catalog/page.tsx`, `apps/web/src/app/[lang]/gallery/[slug]/page.tsx`

- [x] **Step 1: Home page**

Replace `apps/web/src/app/[lang]/page.tsx` with:

```tsx
import type { Metadata } from 'next';
import { getGallery } from '@/lib/api';
import { GalleryExperience } from '@/components/gallery/experience';
import { JsonLd } from '@/components/json-ld';
import { getTranslation } from '@/i18n/server';
import { localePath, preferredLocale } from '@/lib/locale';
import { languageAlternates, siteUrl } from '@/lib/seo';
import { siteStructuredData } from '@/lib/structured-data';
export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ work?: string; room?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const lang = preferredLocale((await params).lang);
  return { alternates: languageAlternates(lang, '/') };
}

export default async function Page({ params, searchParams }: Props) {
  const [data, query, { lang: requested }] = await Promise.all([getGallery(), searchParams, params]);
  const lang = preferredLocale(requested);
  const t = await getTranslation(lang);
  return (
    <>
      {data ? (
        <GalleryExperience
          data={data}
          initialSlug={query.work}
          initialRoom={query.room === 'gallery' ? 'gallery' : 'home'}
        />
      ) : (
        <main className="recovery-page">
          <span className="wordmark">Amal</span>
          <h1>The atelier is getting ready.</h1>
          <p>Start the local gallery API, then refresh this page.</p>
          <a className="button dark" href={localePath(lang)}>
            Try again
          </a>
        </main>
      )}
      <JsonLd data={siteStructuredData(lang, siteUrl(), t('meta.siteName'), t('artist.name'))} />
    </>
  );
}
```

- [x] **Step 2: Catalog**

Replace `apps/web/src/app/[lang]/catalog/page.tsx` with:

```tsx
import type { Metadata } from 'next';
import { getGallery } from '@/lib/api';
import { CatalogBrowser } from '@/components/catalog-browser';
import { JsonLd } from '@/components/json-ld';
import { getTranslation } from '@/i18n/server';
import { localePath, preferredLocale } from '@/lib/locale';
import { languageAlternates, pick, siteUrl, socialFor } from '@/lib/seo';
import { collectionStructuredData } from '@/lib/structured-data';
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = preferredLocale((await params).lang);
  const [t, data] = await Promise.all([getTranslation(lang), getGallery()]);
  const title = t('catalog.title');
  const description = t('catalog.description');
  const first = data?.artworks[0];
  const image = first ? { url: first.image.detail, alt: pick(lang, first.alt, first.altAr) } : undefined;
  return {
    title,
    description,
    alternates: languageAlternates(lang, '/catalog'),
    ...socialFor(lang, { title, description, path: '/catalog', image }, t('meta.siteName')),
  };
}

export default async function CatalogPage({ params }: Props) {
  const [data, { lang: requested }] = await Promise.all([getGallery(), params]);
  const lang = preferredLocale(requested);
  if (!data)
    return (
      <main className="recovery-page">
        <h1>The collection is getting ready.</h1>
        <a href={localePath(lang, '/catalog')}>Try again / حاولي مجدداً</a>
      </main>
    );
  const t = await getTranslation(lang);
  return (
    <>
      <CatalogBrowser data={data} />
      <JsonLd data={collectionStructuredData(data.artworks, lang, siteUrl(), t('catalog.title'))} />
    </>
  );
}
```

- [x] **Step 3: Artwork page**

Replace `apps/web/src/app/[lang]/gallery/[slug]/page.tsx` with:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { getArtwork, getGallery } from '@/lib/api';
import { ArtworkDetail } from '@/components/artwork-detail';
import { Wordmark } from '@/components/brand';
import { JsonLd } from '@/components/json-ld';
import { LanguageSwitch } from '@/components/language-switch';
import { getTranslation } from '@/i18n/server';
import { localePath, preferredLocale } from '@/lib/locale';
import { languageAlternates, pick, robotsMeta, siteUrl, socialFor, summarize } from '@/lib/seo';
import { artworkStructuredData } from '@/lib/structured-data';
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: requested, slug } = await params;
  const lang = preferredLocale(requested);
  const [art, t] = await Promise.all([getArtwork(slug), getTranslation(lang)]);
  if (!art) return { title: t('artwork.fallbackTitle') };
  const path = `/gallery/${art.slug}`;
  const title = pick(lang, art.title, art.titleAr);
  const alt = pick(lang, art.alt, art.altAr);
  const description = summarize(pick(lang, art.description, art.descriptionAr) || alt);
  return {
    title,
    description,
    alternates: languageAlternates(lang, path),
    ...socialFor(lang, { title, description, path, image: { url: art.image.detail, alt } }, t('meta.siteName')),
    robots: art.sample ? { ...robotsMeta(), index: false } : robotsMeta(),
  };
}

export default async function ArtworkPage({ params }: Props) {
  const { lang: requested, slug } = await params;
  const lang = preferredLocale(requested);
  const [art, data, t] = await Promise.all([getArtwork(slug), getGallery(), getTranslation(lang)]);
  if (!art || !data) notFound();
  const index = data.artworks.findIndex((a) => a.id === art.id);
  return (
    <main className="standalone-detail">
      <header className="site-header">
        <Wordmark />
        <div className="header-actions">
          <LanguageSwitch />
          <a className="text-link" href={localePath(lang, '/catalog')}>
            Collection / الأعمال
          </a>
        </div>
      </header>
      <ArtworkDetail art={art} settings={data.settings} neighbors={artworkNeighbors(data.artworks, index)} />
      <JsonLd data={artworkStructuredData(art, lang, siteUrl(), t('artist.name'))} />
    </main>
  );
}
```

`robots` is always set here, never `undefined`: Next copies every key a page returns, so `robots: undefined` would erase the layout's `noindex` tag (`mergeMetadata` in `next/dist/lib/metadata/metadata-resolution-primitives.js`).

- [x] **Step 4: Checks and commit**

Run: `npm run typecheck && npm run lint && npm test`
Expected: all pass, all files within 150 lines.

```bash
git add "apps/web/src/app/[lang]"
git commit -m "Give home, catalog and artwork pages translated metadata and structured data"
```

---

### Task 6: Sitemap

**Files:**
- Create: `apps/web/src/app/sitemap.ts`

- [x] **Step 1: Implement**

```ts
import type { MetadataRoute } from 'next';
import { getGallery } from '@/lib/api';
import { siteUrl, sitemapEntries } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getGallery();
  return sitemapEntries(siteUrl(), data?.artworks ?? []);
}
```

`sitemapEntries` is already covered by `tests/seo.test.ts`. `/sitemap.xml` and `/robots.txt` have file extensions, so the proxy never redirects them to a language.

- [x] **Step 2: Checks and commit**

Run: `npm run typecheck && npm run lint`
Expected: pass.

```bash
git add apps/web/src/app/sitemap.ts
git commit -m "Publish a bilingual sitemap of real works"
```

---

### Task 7: Verify the rendered output in both switch states

**Files:**
- Create: `scripts/verify-seo.mjs`
- Modify: root `package.json`

- [x] **Step 1: Write the check**

`scripts/verify-seo.mjs`:

```js
import assert from 'node:assert/strict';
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
```

- [x] **Step 2: Register it**

In the root `package.json`, after `"verify:locale"`, add:

```json
"verify:seo": "node scripts/verify-seo.mjs",
```

- [x] **Step 3: Commit**

```bash
git add scripts/verify-seo.mjs package.json
git commit -m "Verify rendered SEO tags, robots and sitemap in both indexing states"
```

- [x] **Step 4: Run against a clean build in both states**

Do not restart the owner's servers on 3000 or 3004. Build the branch in a throwaway worktree and serve it on 3005; it talks to the running API on 4000. Run the check scripts from the main checkout.

```bash
W="<scratchpad>/wt"
git worktree add --detach "$W" HEAD
(cd "$W" && npm ci --no-audit --no-fund && npm run build -w @amal/web)
```

State 1, default (not indexable). In `$W/apps/web`, start `npx next start --hostname 127.0.0.1 --port 3005` in the background, then from the main checkout:

```bash
GALLERY_VERIFY_URL=http://127.0.0.1:3005 npm run verify:seo
GALLERY_VERIFY_URL=http://127.0.0.1:3005 npm run verify:locale
```

Expected: `SEO verified at http://127.0.0.1:3005 (indexable: false)` and `Language routing verified`.

State 2, launched. Stop that server: find the PID listening on 3005, confirm its command line points into `$W`, then stop it. Start it again with `SITE_INDEXABLE=true SITE_URL=https://amal.example`, same command, then:

```bash
GALLERY_VERIFY_URL=http://127.0.0.1:3005 EXPECT_SITE_URL=https://amal.example EXPECT_INDEXABLE=true npm run verify:seo
```

Expected: `SEO verified at http://127.0.0.1:3005 (indexable: true)`.

Stop the server the same way, then `git worktree remove --force "$W" && git worktree prune`.

---

### Task 8: Launch notes

**Files:**
- Modify: `.env.example`, `docs/SETUP.md`, `docs/HANDOFF.md`, this plan's checkboxes

- [x] **Step 1: `.env.example`**

Append:

```
# Next.js runtime (apps/web). Next.js does not read this root file: set these on the web process.
# SITE_URL above is also the web app's public address for canonical links, previews and the sitemap.
# Leave SITE_INDEXABLE=false until the owner approves the reveal.
SITE_INDEXABLE=false
```

- [x] **Step 2: `docs/SETUP.md`**

Add a section after "Production setup, not deployed":

```markdown
## Search engines

Public pages carry canonical and English/Arabic hreflang links, translated titles and descriptions, share previews with the painting, schema.org data (`VisualArtwork`, plus `Product` with a price `Offer` for real works), `/sitemap.xml` and `/robots.txt`.

Nothing is indexed until launch. The Next.js process reads two variables at run time; no rebuild is needed to change them:

- `SITE_URL`: the public HTTPS origin, for example `https://amal.art`. Defaults to the local preview address.
- `SITE_INDEXABLE`: `true` allows indexing of public pages. Anything else keeps every response `noindex` and `robots.txt` closed. The artist space and private API paths are never indexed.

Launch order: replace the sample studies with real works (samples are never listed or offered), set `REVEAL_PUBLISHED=true` on the API, set `SITE_URL` and `SITE_INDEXABLE=true` on the web process, then submit `https://<site>/sitemap.xml` in Google Search Console and Bing Webmaster Tools and check one artwork page with Google's Rich Results Test. Run `npm run verify:seo` (see the script header for its environment variables) against the deployed site.
```

- [x] **Step 3: `docs/HANDOFF.md`**

Add a `seo-metadata` row ("Awaiting review", one-line summary). Set suggested task 1 to "Phase 3 of docs/superpowers/plans/2026-12-05-i18n-seo.md: visitor strings into i18next, language switch, Arabic wording review. Write its detailed plan first."

- [x] **Step 4: Final checks, tick the boxes, commit, stop for review**

Run: `npm run lint && npm run typecheck && npm test`
Expected: all pass.

Tick this plan's completed steps, add execution notes, then:

```bash
git add .env.example docs
git commit -m "Document the search launch switch and checklist"
```

Report to the owner: what changed, checks and results, what to look at, and anything skipped.

---

## Self-review

- **Coverage against Phase 2 in the parent plan:** canonical + hreflang (Tasks 1, 4, 5), translated titles/descriptions (Tasks 3, 5), Open Graph/X previews with the painting (Tasks 1, 5), JSON-LD `VisualArtwork` + `Offer` and `Person` (Task 2, 5), sitemap (Tasks 1, 6), robots (Task 4), one switch (Tasks 1, 4, 8). Crawlable home links: intentionally dropped (decision 4, verified in Task 7 by `home links to the catalog`).
- **Names used consistently:** `siteUrl`, `isIndexable`, `robotsMeta`, `robotsHeader`, `pick`, `summarize`, `languageAlternates`, `socialFor`, `sitemapEntries`, `serializeJsonLd`, `artworkStructuredData`, `collectionStructuredData`, `siteStructuredData`, `JsonLd`.
- **Known limits:** structured data has no physical width/height because dimensions are free text today (structured sizes are a later roadmap item). The catalog's `generateMetadata` fetches the gallery a second time per request; acceptable at this scale. Rich-result eligibility can only be confirmed with Google's tools after deployment.

## Phase 2 execution notes

- All tasks done on `seo-metadata`, one commit each. Lint, typecheck and unit tests (49) pass.
- Verified on a clean build in a throwaway worktree on port 3005, with the owner's servers untouched. `verify:seo` passed with indexing off (`EXPECT_SITE_URL=http://127.0.0.1:3000`, the server's default `SITE_URL`) and with `SITE_INDEXABLE=true SITE_URL=https://amal.example`. `verify:locale` and `verify:touch` also passed.
- Finding: Next.js adds neither proxy nor `next.config` headers to responses it forwards to the API (`/api/...` rewrites). The old build had no `X-Robots-Tag` there either, so this is not a regression. `robots.txt` covers `/api/auth/` and `/api/v1/admin/`, which need a session anyway. Documented in `docs/SETUP.md`. The API was not changed.
- The Arabic strings in Task 3 await the owner's wording review.
