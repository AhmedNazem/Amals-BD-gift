'use client';
import type { Artwork, AdminArtwork } from '@amal/shared';
import { revealDuration, revealTiming } from '@amal/shared/reveal';
import { revealVersion } from '@amal/shared/reveal-presets';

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
  revealPreset: NonNullable<Artwork['revealPreset']> | null;
  revealVersion: number;
  revealFocus: NonNullable<Artwork['revealFocus']> | null;
  revealStyle: NonNullable<Artwork['revealStyle']> | null;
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
  revealPreset: null,
  revealVersion,
  revealFocus: null,
  revealStyle: null,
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
          revealPreset: art.revealPreset ?? null,
          revealVersion: art.revealVersion ?? revealVersion,
          revealFocus: art.revealFocus ?? null,
          revealStyle: art.revealStyle ?? null,
          imageId: art.imageId,
        }
      : empty
  );
}
