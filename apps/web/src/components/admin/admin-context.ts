'use client';
import { createContext, useContext } from 'react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import type { DailyNote } from './use-daily-note';
import type { Owner } from './dashboard-types';
import type { StatusCounts } from './collection-filter';

/** What the studio frame shares with each page: who is signed in, the gallery, and the frame's notices. */
export type AdminContextValue = {
  owner: Owner;
  works: AdminArtwork[];
  total: number;
  /** Works in each status across the whole collection, when the server says. */
  counts: StatusCounts | null;
  /** True while every remaining page loads for a search or filter. */
  pagingAll: boolean;
  settings: GallerySettings | null;
  checking: boolean;
  load: () => Promise<void>;
  loadMore: () => Promise<void>;
  loadRest: () => Promise<void>;
  setNotice: (message: string) => void;
  setError: (message: string) => void;
  /** A page says when a painting editor fills it, so the menu and the day's note step aside. */
  openKeepsake: (letter: DailyNote) => void;
  setEditing: (editing: boolean) => void;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin is only available inside the studio frame.');
  return value;
}
