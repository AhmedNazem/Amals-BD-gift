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
  it('gives search engines the physical size in standard units when it can be read', () => {
    const data = artworkStructuredData(artwork({ dimensions: '40 × 60 cm' }), 'en', site, 'Amal');
    expect(data.width).toEqual({ '@type': 'Distance', name: '40 cm' });
    expect(data.height).toEqual({ '@type': 'Distance', name: '60 cm' });
    const inches = artworkStructuredData(artwork({ dimensions: '8 × 10 in' }), 'en', site, 'Amal');
    expect(inches.width).toEqual({ '@type': 'Distance', name: '8 in' });
  });

  it('says nothing about size when it was written freely', () => {
    const data = artworkStructuredData(artwork({ dimensions: 'Large' }), 'en', site, 'Amal');
    expect(data.width).toBeUndefined();
    expect(data.height).toBeUndefined();
  });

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
      seller: { '@id': 'https://amal.art/#artist' },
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
      { '@type': 'Person', '@id': 'https://amal.art/#artist', name: 'Amal', url: 'https://amal.art/en', jobTitle: 'Artist' },
    ]);
  });
  it('describes the artist and links her Instagram, ignoring anything that is not a web address', () => {
    const person = siteStructuredData('ar', site, 'Amal', 'أمل', { about: 'Drawings.', instagram: 'https://instagram.com/amal' })['@graph'][1];
    expect(person).toMatchObject({ jobTitle: 'فنانة تشكيلية', description: 'Drawings.', sameAs: ['https://instagram.com/amal'] });
    const handle = siteStructuredData('en', site, 'Amal', 'Amal', { about: '', instagram: '@amal' })['@graph'][1];
    expect(handle).not.toHaveProperty('sameAs');
    expect(handle).not.toHaveProperty('description');
  });
});
