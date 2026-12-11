'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminArtwork, GallerySettings } from '@amal/shared';
import { authClient } from '@/lib/auth-client';
import { useLanguage } from '@/lib/i18n';
import { AdminRequestError, request } from './api';
import type { Owner } from './dashboard-types';
import type { StatusCounts } from './collection-filter';

type Page = { items: AdminArtwork[]; total: number; counts?: StatusCounts };

export function useDashboardData(onSignOut: () => void) {
  const { t } = useLanguage();
  const [owner, setOwner] = useState<Owner | null>(null);
  const [checking, setChecking] = useState(true);
  const [works, setWorks] = useState<AdminArtwork[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<StatusCounts | null>(null);
  const [pagingAll, setPagingAll] = useState(false);
  const loaded = useRef<AdminArtwork[]>([]);
  useEffect(() => { loaded.current = works; }, [works]);
  const [settings, setSettings] = useState<GallerySettings | null>(null);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const authenticated = useRef(false);
  const leaving = useRef(false);
  const paging = useRef(false);
  const clearPrivate = useCallback(() => {
    authenticated.current = false;
    setOwner(null); setSettings(null); setWorks([]); setTotal(0); setCounts(null);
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
        request<Page>('artworks'),
        request<GallerySettings>('settings'),
      ]);
      if (current !== generation.current) return;
      setWorks(list.items); setTotal(list.total); setCounts(list.counts ?? null); setSettings(config);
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
  /** The next page, or with `all` every page left, so a search or filter sees the whole collection. */
  const fetchPages = useCallback(async (all: boolean) => {
    if (paging.current || leaving.current || !authenticated.current) return;
    paging.current = true; setPagingAll(all);
    const current = generation.current;
    try {
      let list = loaded.current, whole = Infinity;
      do {
        const more = await request<Page>('artworks?offset=' + list.length);
        if (current !== generation.current) return;
        const fresh = more.items.filter(a => !list.some(old => old.id === a.id));
        list = [...list, ...fresh]; whole = more.total;
        setWorks(list); setTotal(more.total); if (more.counts) setCounts(more.counts);
        if (!fresh.length) break;
      } while (all && list.length < whole);
    } catch (err) {
      if (current !== generation.current) return;
      if (err instanceof AdminRequestError && [401, 403].includes(err.status)) await load();
      else setError(t('Could not load more paintings. Please try again.', 'تعذّر تحميل المزيد من اللوحات. حاولي مجدداً.'));
    } finally { paging.current = false; setPagingAll(false); }
  }, [load, t]);
  const loadMore = useCallback(() => fetchPages(false), [fetchPages]);
  const loadRest = useCallback(() => fetchPages(true), [fetchPages]);
  return {owner, checking, works, total, counts, pagingAll, settings, error, setError, load, signOut, loadMore, loadRest};
}
