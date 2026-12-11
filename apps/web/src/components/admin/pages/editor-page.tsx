'use client';
import { useEffect } from 'react';
import type { GallerySettings } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { useAdmin } from '../admin-context';
import { ArtworkEditor } from '../artwork-editor';
import { PageLoading, PaintingMissing } from './page-states';

/**
 * One painting's editor, or a new painting's ('new'). Opened from an address, the painting may not be among
 * the works loaded so far, so more are loaded until it is found or the collection runs out.
 */
export function EditorPage({ id, settings, onClose, onSaved }: {
  id: string;
  settings: GallerySettings;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, lang } = useLanguage();
  const { works, total, checking, loadMore } = useAdmin();
  const art = id === 'new' ? undefined : works.find((work) => work.id === id);
  const missing = id !== 'new' && !art;
  const more = works.length < total;
  useEffect(() => {
    if (missing && more && !checking) void loadMore();
    // loadMore is remade on every render, so a new length, not loadMore, is what asks for another page.
  }, [missing, more, checking, works.length]);
  // The browser tab and history name the painting that is open.
  const name = id === 'new' ? t('Add a work', 'أضيفي عملاً') : art ? (lang === 'ar' && art.titleAr ? art.titleAr : art.title) : '';
  const collection = t('Your collection', 'أعمالكِ');
  useEffect(() => {
    if (!name) return;
    const suffix = document.title.split(' · ').slice(1);
    const mine = [name, ...suffix].join(' · ');
    document.title = mine;
    return () => { if (document.title === mine) document.title = [collection, ...suffix].join(' · '); };
  }, [name, collection]);
  if (missing) return more || checking ? <PageLoading /> : <PaintingMissing onClose={onClose} />;
  return <ArtworkEditor key={id} art={art} settings={settings} onClose={onClose} onSaved={onSaved} />;
}
