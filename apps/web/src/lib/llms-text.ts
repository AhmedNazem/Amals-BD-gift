import type { GalleryData } from '@amal/shared';
import { localePath } from './locale';

/**
 * /llms.txt: the gallery in plain words for AI assistants, so a question about Amal's paintings can be answered
 * with the right titles, prices and links. Only real works for sale; sample studies are left out.
 */
export function llmsText({ settings, artworks }: GalleryData, site: string) {
  const page = (path: string, lang: 'en' | 'ar' = 'en') => site + localePath(lang, path);
  const works = artworks.filter((art) => !art.sample);
  const contact = [
    (settings.email || settings.whatsapp) && 'Each painting page has an "Enquire" link that writes to Amal directly.',
    settings.whatsapp && 'She also answers on WhatsApp.',
    settings.instagram && `Instagram: ${settings.instagram}`,
  ].filter(Boolean);
  const lines = [
    '# Amal: original paintings',
    '',
    `> ${settings.statement.replace(/\s+/g, ' ').trim() || 'Original paintings and drawings by the artist Amal.'}`,
    '',
    'An online gallery of original works by the artist Amal, shown in a walkable 3D atelier and as a catalog.',
    'Every work listed below is an original and is for sale directly from the artist.',
    '',
    `- Gallery (English): ${page('/')}`,
    `- Gallery (Arabic): ${page('/', 'ar')}`,
    `- Catalog: ${page('/catalog')}`,
    '',
    '## How to buy',
    '',
    ...contact.map((line) => `- ${line}`),
    '',
    `## Paintings (${works.length})`,
    '',
    ...works.flatMap((art) => {
      const arabic = art.titleAr && art.titleAr !== art.title ? ` (in Arabic: ${art.titleAr})` : '';
      const sizes = [{ dimensions: art.dimensions, price: art.price }, ...(art.sizeOptions ?? [])]
        .filter((size) => size.price)
        .map((size) => [size.dimensions, `${size.price} ${art.currency}`].filter(Boolean).join(', '));
      const about = art.description.replace(/\s+/g, ' ').trim();
      return [
        `- [${art.title}](${page(`/gallery/${art.slug}`)})${arabic}: ${[art.medium, sizes.join('; or ')].filter(Boolean).join('. ')}.` +
          (about ? ` ${about}` : ''),
      ];
    }),
    '',
  ];
  return lines.join('\n');
}
