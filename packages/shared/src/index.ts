export type Language = 'en' | 'ar';
import type { RevealPresetId } from './reveal-presets.js';
import type { RevealFocusPoint } from './reveal-focus.js';
import type { RevealStyle } from './reveal-style.js';
export type { RevealPresetId } from './reveal-presets.js';
export type Motif = 'rose' | 'leaf' | 'music';
export type Artwork = {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  alt: string;
  altAr: string;
  description: string;
  descriptionAr: string;
  medium: string;
  mediumAr: string;
  sizeOptions?: {dimensions:string;price:string}[];
  dimensions: string;
  price: string;
  currency: string;
  order: number;
  motif: Motif;
  /** Seconds for the menu reveal. Older published snapshots use the shared default. */
  revealDuration?: number;
  revealPreset?: RevealPresetId | null;
  revealVersion?: number;
  revealFocus?: RevealFocusPoint | null;
  /** Softness, spread and direction over the chosen effect; absent means the effect's own look. */
  revealStyle?: RevealStyle | null;
  sample: boolean;
  image: { id: string; width: number; height: number; thumbnail: string; texture: string; detail: string };
  /** When the work first entered the collection (ISO 8601). */
  addedAt?: string;
};
export type RoomLayout = {
  shape: 'crescent' | 'wide' | 'intimate';
  cabinetX: number;
  cabinetZ: number;
  turned: boolean;
  roseScale: number;
  featured: string | null;
  entranceSlots?: (string | null)[];
};
export type GallerySettings = {
  roomLayout?: RoomLayout | null;
  title: string;
  titleAr: string;
  statement: string;
  statementAr: string;
  email: string | null;
  whatsapp: string | null;
  instagram: string | null;
  /** The lettering she chose (packages/shared/src/font-pairs.js); missing means the original. */
  fontPair?: string;
  /** The exhibition's reveal edge and flow, for paintings without their own. */
  revealStyle?: RevealStyle | null;
  revision: number;
  siteUrl?: string;
};
export type GalleryData = { settings: GallerySettings; artworks: Artwork[]; total: number };
export type AdminArtwork = Omit<Artwork, 'image'> & {
  imageId: string | null;
  status: 'DRAFT' | 'PUBLISHED';
  revision: number;
  image: Artwork['image'] | null;
  hasUnpublishedChanges: boolean;
};
