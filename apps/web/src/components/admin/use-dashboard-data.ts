'use client';
import { useCallback, useEffect, useState } from 'react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import { authClient } from '@/lib/auth-client';
import { request } from './api';
import type { Owner } from './dashboard-types';

export function useDashboardData(onSignOut: () => void) {
  const [owner, setOwner] = useState<Owner | null>(null);
  const [checking, setChecking] = useState(true);
  const [works, setWorks] = useState<AdminArtwork[]>([]);
  const [total, setTotal] = useState(0);
  const [settings, setSettings] = useState<GallerySettings | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setChecking(true);
    setError('');
    try {
      const session = await request<Owner>('session');
      setOwner(session);
      if (session.twoFactorEnabled) {
        const [list, config] = await Promise.all([
          request<{ items: AdminArtwork[]; total: number }>('artworks'),
          request<GallerySettings>('settings'),
        ]);
        setWorks(list.items);
        setTotal(list.total);
        setSettings(config);
      }
    } catch (err) {
      if (owner) setError(err instanceof Error ? err.message : 'Please sign in again.');
      else setOwner(null);
    } finally {
      setChecking(false);
    }
  }, [owner]);
  useEffect(() => {
    let active = true;
    async function initial() {
      try {
        const session = await request<Owner>('session');
        if (!active) return;
        setOwner(session);
        if (session.twoFactorEnabled) {
          const [list, config] = await Promise.all([
            request<{ items: AdminArtwork[]; total: number }>('artworks'),
            request<GallerySettings>('settings'),
          ]);
          if (active) {
            setWorks(list.items);
            setTotal(list.total);
            setSettings(config);
          }
        }
      } catch {
        if (active) setOwner(null);
      } finally {
        if (active) setChecking(false);
      }
    }
    initial();
    return () => {
      active = false;
    };
  }, []);
  const signOut = async () => {
    await authClient.signOut();
    setOwner(null);
    setSettings(null);
    setWorks([]);
    onSignOut();
  };
  const loadMore = async () => {
    const more = await request<{ items: AdminArtwork[] }>('artworks?offset=' + works.length);
    setWorks([...works, ...more.items]);
  };
  return {owner, checking, works, total, settings, error, setError, load, signOut, loadMore};
}
