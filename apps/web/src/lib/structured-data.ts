import type { Artwork } from '@amal/shared';
import { localePath, type Locale } from './locale';
import { pick } from './seo';
import { parseDimensions } from '@amal/shared/dimensions';

const context = 'https://schema.org';

/** JSON for a <script type="application/ld+json">, with < escaped so content cannot end the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** A painting page. Real works are also a Product with an Offer; sample studies are never offered. */
export function artworkStructuredData(art: Artwork, locale: Locale, site: string, artist: string) {
  const url = site + localePath(locale, `/gallery/${art.slug}`);
  // Width and height as schema.org Distances, only when the size was written as width × height with a unit.
  const size = parseDimensions(art.dimensions);
  const distance = (value: number | undefined) => size && value ? { '@type': 'Distance', name: `${value} ${size.unit}` } : undefined;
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
    width: distance(size?.width),
    height: distance(size?.height),
    creator: { '@type': 'Person', '@id': `${site}/#artist`, name: artist },
    offers: art.sample
      ? undefined
      : {
          '@type': 'Offer',
          url,
          price: art.price,
          priceCurrency: art.currency,
          availability: 'https://schema.org/InStock',
          // Sold by the artist herself, so search and AI shopping results know whom to buy from.
          seller: { '@id': `${site}/#artist` },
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

type Profile = { about?: string; instagram?: string | null };

/** The site and its artist, referenced by @id from each artwork. */
export function siteStructuredData(locale: Locale, site: string, siteName: string, artist: string, profile: Profile = {}) {
  const url = site + localePath(locale, '/');
  const instagram = profile.instagram && /^https?:\/\//.test(profile.instagram) ? [profile.instagram] : undefined;
  return {
    '@context': context,
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}/#website`, url, name: siteName, inLanguage: locale },
      {
        '@type': 'Person', '@id': `${site}/#artist`, name: artist, url,
        jobTitle: locale === 'ar' ? 'فنانة تشكيلية' : 'Artist',
        ...(profile.about && { description: profile.about }),
        ...(instagram && { sameAs: instagram }),
      },
    ],
  };
}
