'use client';
import { createContext, useContext } from 'react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import type { Owner } from './dashboard-types';

/** What the studio frame shares with each page: who is signed in, the gallery, and the frame's notices. */
export type AdminContextValue = {
  owner: Owner;
  works: AdminArtwork[];
  total: number;
  settings: GallerySettings | null;
  checking: boolean;
  load: () => Promise<void>;
  loadMore: () => Promise<void>;
  setNotice: (message: string) => void;
  setError: (message: string) => void;
  /** A page says when a painting editor fills it, so the menu and the day's note step aside. */
  setEditing: (editing: boolean) => void;
  /** Enquiries reports how many letters are unread, for the count beside its menu item. */
  setUnread: (count: number) => void;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin is only available inside the studio frame.');
  return value;
}
