import { cache } from 'react';
import type { GalleryData, Artwork } from '@amal/shared';
import { previewCollection } from './preview-collection';
import { storefrontPreview } from './storefront-mode';
import { apiHeaders } from './api-proxy';
import { hideEmail } from './contact-email';
import { withExhibitionDefaults } from './exhibition-defaults';
const internal = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
// One request per page view: the page and its link preview both read the gallery.
export const getGallery = cache(loadGallery);
async function loadGallery(): Promise<GalleryData | null> {
  if (storefrontPreview) return previewCollection;
  try {
    const res = await fetch(`${internal}/v1/gallery`, {
      cache: 'no-store',
      headers: apiHeaders(),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const gallery: GalleryData = await res.json();
    let offset = gallery.artworks.length;
    while (offset < gallery.total) {
      const response = await fetch(`${internal}/v1/artworks?offset=${offset}&limit=100`, {
        cache: 'no-store',
        headers: apiHeaders(),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Could not load the exhibition');
      const page = await response.json();
      if (!page.items.length) break;
      gallery.artworks.push(...page.items);
      offset += page.items.length;
    }
    // The API already scrambles her email; this only guards against an older API that does not.
    return withExhibitionDefaults({ ...gallery, settings: { ...gallery.settings, email: hideEmail(gallery.settings.email) } });
  } catch {
    return null;
  }
}
export async function getArtwork(slug: string): Promise<Artwork | null> {
  if (storefrontPreview) return previewCollection.artworks.find(work => work.slug === slug) ?? null;
  try {
    const res = await fetch(`${internal}/v1/artworks/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      headers: apiHeaders(),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}
