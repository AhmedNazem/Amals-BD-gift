'use client';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { splitLocale } from '@/lib/locale';
import { morph } from '@/lib/view-transition';
import { collectionAddress, readCollectionAddress, type CollectionView } from './collection-address';

const here = (pathname: string) =>
  readCollectionAddress(splitLocale(pathname).rest, typeof location === 'undefined' ? '' : location.search);

/**
 * The collection keeps its state in its address: the open painting, the filter and the search.
 * Opening a painting from the list writes the address in place, without loading a page, so the painting
 * grows out of its row and the list keeps its place behind it. A reload or a shared link opens the same view,
 * and Back and Forward move between the list and the painting.
 */
export function useCollectionAddress() {
  const { href } = useLanguage();
  const pathname = usePathname();
  const [start] = useState(() => here(pathname));
  const [open, setOpen] = useState(start.open);
  const [filter, setFilterState] = useState(start.filter);
  const [query, setQueryState] = useState(start.query);
  const [morphing, setMorphing] = useState('');
  // What the page is showing or about to show, so the address catching up does not open it twice.
  const intended = useRef(start.open);
  const leaving = useRef(false);
  const write = (view: CollectionView, entry: 'push' | 'replace') => {
    const url = href(collectionAddress(view));
    if (entry === 'push') history.pushState({ fromList: true }, '', url);
    else history.replaceState(null, '', url);
  };
  const openPainting = (id: string) => {
    intended.current = id;
    flushSync(() => setMorphing(id === 'new' ? '' : id));
    morph(() => setOpen(id));
    write({ open: id, filter, query }, 'push');
  };
  const closePainting = () => {
    intended.current = null;
    morph(() => setOpen(null));
    // Opened from the list: step back to the list's own entry, so Back does not reopen the painting.
    if ((history.state as { fromList?: boolean } | null)?.fromList) leaving.current = true;
    else write({ open: null, filter, query }, 'replace');
  };
  // Only once the editor has gone, so its unsaved-changes check is no longer listening.
  useEffect(() => {
    if (open || !leaving.current) return;
    leaving.current = false;
    history.back();
  }, [open]);
  // Back, Forward or a menu link changed the address: show what it names.
  useEffect(() => {
    const view = here(pathname);
    if (view.open === intended.current) return;
    intended.current = view.open;
    leaving.current = false;
    if (!view.open) { setFilterState(view.filter); setQueryState(view.query); }
    queueMicrotask(() => {
      flushSync(() => setMorphing(view.open && view.open !== 'new' ? view.open : ''));
      morph(() => setOpen(view.open));
    });
  }, [pathname]);
  const setFilter = (value: string) => { setFilterState(value); write({ open: null, filter: value, query }, 'replace'); };
  const setQuery = (value: string) => { setQueryState(value); write({ open: null, filter, query: value }, 'replace'); };
  return { open, filter, setFilter, query, setQuery, morphing, openPainting, closePainting };
}
