'use client';
import type { ReactNode } from 'react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { ArtworkInspection } from './artwork-inspection';

export type ArtworkDetailProps = {
  art: Artwork;
  settings: GallerySettings;
  onClose?: () => void;
  onNeighbor?: (slug: string) => void;
  neighbors?: { previous?: Artwork; next?: Artwork };
  preview?: boolean;
  /** Set on a painting's own address, where closing and moving between works are real links. */
  closeHref?: string;
  workHref?: (slug: string) => string;
  extra?: ReactNode;
};

/** A painting opened over a room or from the editor. */
export function ArtworkDetail(props: ArtworkDetailProps) {
  return <ArtworkInspection {...props} />;
}
