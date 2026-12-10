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
  it('uses the public address on the live Vercel site, not the one-off address of a deployment', () => {
    delete process.env.SITE_URL;
    process.env.VERCEL_ENV = 'production';
    process.env.VERCEL_URL = 'amal-abc123-team.vercel.app';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'amal-atelier-gallery.vercel.app';
    expect(siteUrl()).toBe('https://amal-atelier-gallery.vercel.app');
  });
  it('keeps a preview deployment on its own address', () => {
    delete process.env.SITE_URL;
    process.env.VERCEL_ENV = 'preview';
    process.env.VERCEL_URL = 'amal-abc123-team.vercel.app';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'amal-atelier-gallery.vercel.app';
    expect(siteUrl()).toBe('https://amal-abc123-team.vercel.app');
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
