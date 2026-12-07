'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import { authClient } from '@/lib/auth-client';
import { useLanguage } from '@/lib/i18n';
import { AdminRequestError, request } from './api';
import type { Owner } from './dashboard-types';

export function useDashboardData(onSignOut: () => void) {
  const { t } = useLanguage();
  const [owner, setOwner] = useState<Owner | null>(null);
  const [checking, setChecking] = useState(true);
  const [works, setWorks] = useState<AdminArtwork[]>([]);
  const [total, setTotal] = useState(0);
  const [settings, setSettings] = useState<GallerySettings | null>(null);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const authenticated = useRef(false);
  const leaving = useRef(false);
  const paging = useRef(false);
  const clearPrivate = useCallback(() => {
    authenticated.current = false;
    setOwner(null); setSettings(null); setWorks([]); setTotal(0);
  }, []);
  const load = useCallback(async () => {
    if (leaving.current) return;
    const current = ++generation.current;
    setChecking(true); setError('');
    try {
      const session = await request<Owner>('session');
      if (current !== generation.current) return;
      authenticated.current = true;
      setOwner(session);
      const [list, config] = await Promise.all([
        request<{ items: AdminArtwork[]; total: number }>('artworks'),
        request<GallerySettings>('settings'),
      ]);
      if (current !== generation.current) return;
      setWorks(list.items); setTotal(list.total); setSettings(config);
    } catch (err) {
      if (current !== generation.current) return;
      if (err instanceof AdminRequestError && [401, 403].includes(err.status)) {
        const wasSignedIn = authenticated.current;
        clearPrivate();
        if (wasSignedIn) setError(t('Your session has ended. Sign in with a new email code.', 'انتهت جلستكِ. ادخلي مجدداً برمز بريد جديد.'));
      } else setError(t('Could not reach your studio. Check your connection and try again.', 'تعذّر الوصول إلى مرسمكِ. تحققي من الاتصال وحاولي مجدداً.'));
    } finally {
      if (current === generation.current) setChecking(false);
    }
  }, [clearPrivate, t]);
  useEffect(() => {
    void load();
    return () => { generation.current++; };
  }, [load]);
  const signOut = async () => {
    if (leaving.current) return;
    leaving.current = true;
    generation.current++;
    setError('');
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      generation.current++;
      clearPrivate();
      onSignOut();
    } catch {
      setError(t('Sign-out could not be confirmed. Please try again.', 'تعذّر تأكيد تسجيل الخروج. حاولي مجدداً.'));
    } finally {
      leaving.current = false;
      setChecking(false);
    }
  };
  const loadMore = async () => {
    if (paging.current || leaving.current || !authenticated.current) return;
    paging.current = true;
    const current = generation.current;
    try {
      const more = await request<{ items: AdminArtwork[] }>('artworks?offset=' + works.length);
      if (current === generation.current) setWorks(prev => [...prev, ...more.items.filter(a => !prev.some(old => old.id === a.id))]);
    } catch (err) {
      if (current !== generation.current) return;
      if (err instanceof AdminRequestError && [401, 403].includes(err.status)) await load();
      else setError(t('Could not load more paintings. Please try again.', 'تعذّر تحميل المزيد من اللوحات. حاولي مجدداً.'));
    } finally { paging.current = false; }
  };
  return {owner, checking, works, total, settings, error, setError, load, signOut, loadMore};
}
