import type { GalleryData } from '@amal/shared';
import { inheritRevealStyle } from '@amal/shared/reveal-style';

/** Paintings without their own reveal style take the exhibition's, so every view reveals them the same way. */
export function withExhibitionDefaults(gallery: GalleryData): GalleryData {
  const style = gallery.settings.revealStyle;
  if (!style) return gallery;
  return { ...gallery, artworks: gallery.artworks.map((art) => ({ ...art, revealStyle: inheritRevealStyle(art.revealStyle, style) })) };
}
