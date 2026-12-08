'use client';
import type { Artwork, AdminArtwork } from '@amal/shared';
import { revealDuration, revealTiming } from '@amal/shared/reveal';

export type Draft = {
  title: string;
  titleAr: string;
  alt: string;
  altAr: string;
  description: string;
  descriptionAr: string;
  medium: string;
  mediumAr: string;
  sizeOptions: NonNullable<Artwork["sizeOptions"]>;
  dimensions: string;
  price: string;
  currency: string;
  motif: 'rose' | 'leaf' | 'music';
  revealDuration: number;
  imageId: string | null;
};
const empty: Draft = {
  title: '',
  titleAr: '',
  alt: '',
  altAr: '',
  description: '',
  descriptionAr: '',
  medium: '',
  mediumAr: '',
  dimensions: '',sizeOptions:[],
  price: '',
  currency: 'USD',
  motif: 'rose',
  revealDuration: revealTiming.default,
  imageId: null,
};
export function initialArtworkDraft(art?: AdminArtwork): Draft {
  return (
    art
      ? {
          title: art.title,
          titleAr: art.titleAr,
          alt: art.alt,
          altAr: art.altAr,
          description: art.description,
          descriptionAr: art.descriptionAr,
          medium: art.medium,
          mediumAr: art.mediumAr,
          dimensions: art.dimensions,sizeOptions:art.sizeOptions??[],
          price: art.price,
          currency: art.currency,
          motif: art.motif,
          revealDuration: revealDuration(art.revealDuration),
          imageId: art.imageId,
        }
      : empty
  );
}
