import type { Artwork, ImageAsset } from './generated/prisma/client.js';
import { imageInfo } from './media.js';

export function artworkSnapshot(item: Artwork & { image: ImageAsset | null }) {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    titleAr: item.titleAr,
    alt: item.alt,
    altAr: item.altAr,
    description: item.description,
    descriptionAr: item.descriptionAr,
    medium: item.medium,
    mediumAr: item.mediumAr,
    dimensions: item.dimensions,
    sizeOptions: Array.isArray(item.sizeOptions) ? item.sizeOptions : [],
    price: item.price.toString(),
    currency: item.currency,
    order: item.order,
    motif: item.motif,
    revealDuration: item.revealDuration,
    revealPreset: item.revealPreset,
    revealVersion: item.revealVersion,
    revealFocus: item.revealFocus,
    revealStyle: item.revealStyle,
    sample: item.sample,
    image: item.image ? imageInfo(item.image) : null,
  };
}
