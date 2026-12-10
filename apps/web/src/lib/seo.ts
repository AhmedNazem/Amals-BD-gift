import type { Artwork } from '@amal/shared';
import { localePath, locales, pick, type Locale } from './locale';
import { storefrontPreview } from './storefront-mode';

export { pick };

const localSite = 'http://127.0.0.1:3000';
const noindex = 'noindex, nofollow, noarchive';
const privatePath = /^\/(?:(?:en|ar)\/admin(?:\/|$)|api\/auth(?:\/|$)|api\/v1\/admin(?:\/|$)|artist-status$)/;
const ogLocales: Record<Locale, string> = { en: 'en_US', ar: 'ar_AR' };

/**
 * Public origin of the site: SITE_URL, else on Vercel the project's own address for the live site.
 * A single deployment's address asks outsiders to sign in, so link previews could not load from it.
 */
export function siteUrl(): string {
  const { SITE_URL, VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL } = process.env;
  const vercel = (VERCEL_ENV === 'production' && VERCEL_PROJECT_PRODUCTION_URL) || VERCEL_URL;
  return (SITE_URL || (vercel && `https://${vercel}`) || localSite).replace(/\/+$/, '');
}

/** Search engines may index public pages only when SITE_INDEXABLE is exactly "true". */
export function isIndexable(): boolean {
  return !storefrontPreview && process.env.SITE_INDEXABLE === 'true';
}

export function robotsMeta(): { index: boolean; follow: boolean } {
  const allowed = isIndexable();
  return { index: allowed, follow: allowed };
}

/** X-Robots-Tag value for a response, or null when the page may be indexed. */
export function robotsHeader(pathname: string, indexable = isIndexable()): string | null {
  return indexable && !privatePath.test(pathname) ? null : noindex;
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
