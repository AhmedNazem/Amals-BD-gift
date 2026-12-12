import { describe, it, expect } from 'vitest';
import type { Artwork, GallerySettings } from '@amal/shared';
import { llmsText } from '../apps/web/src/lib/llms-text';

const settings = {
  title: 'A room for Amal', titleAr: '', statement: 'Drawings of quiet things.', statementAr: '',
  email: 'x', whatsapp: '+964 770 000 0000', instagram: 'https://instagram.com/amal',
} as GallerySettings;
const art = (patch: Partial<Artwork>) => ({
  slug: 'a-rose', title: 'A rose', titleAr: 'وردة', description: 'Graphite rose.', medium: 'Graphite', dimensions: '30 × 40 cm',
  price: '180', currency: 'USD', sample: false, sizeOptions: [{ dimensions: '50 × 70 cm', price: '260' }], ...patch,
}) as Artwork;

describe('the plain summary AI assistants read', () => {
  const text = llmsText({ settings, artworks: [art({}), art({ slug: 'study', title: 'Study', sample: true })], total: 2 }, 'https://made-of-art.fyi');
  it('introduces the artist, the catalog and how to buy', () => {
    expect(text.startsWith('# Amal')).toBe(true);
    expect(text).toContain('Drawings of quiet things.');
    expect(text).toContain('https://made-of-art.fyi/en/catalog');
    expect(text).toContain('https://instagram.com/amal');
    expect(text).toContain('WhatsApp');
  });
  it('lists each painting for sale with its link, size, price and other sizes', () => {
    expect(text).toContain('[A rose](https://made-of-art.fyi/en/gallery/a-rose)');
    expect(text).toContain('وردة');
    expect(text).toContain('30 × 40 cm, 180 USD');
    expect(text).toContain('50 × 70 cm, 260 USD');
  });
  it('promises an Enquire link only once an email or WhatsApp number is set', () => {
    const bare = llmsText({ settings: { ...settings, email: null, whatsapp: null }, artworks: [art({})], total: 1 }, 'https://x.test');
    expect(bare).not.toContain('Enquire');
    expect(bare).toContain('https://instagram.com/amal');
  });
  it('leaves sample studies out', () => {
    expect(text).not.toContain('Study');
  });
});
