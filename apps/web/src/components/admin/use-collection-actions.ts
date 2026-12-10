'use client';
import { useState } from 'react';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';
import { request } from './api';
import { motionAllowed } from '@/lib/view-transition';

export function useCollectionActions(
  works: AdminArtwork[], load: () => Promise<void>,
  setError: (message: string) => void, setNotice: (message: string) => void,
) {
  const {t, lang} = useLanguage();
  const [busy, setBusy] = useState('');
  const [working, setWorking] = useState<'publish' | 'unpublish' | 'reorder' | 'delete' | ''>('');
  const start = (a: AdminArtwork, action: typeof working) => { setBusy(a.id); setWorking(action); };
  const finish = () => { setBusy(''); setWorking(''); };
  const name = (a: AdminArtwork) => (lang === 'ar' && a.titleAr ? a.titleAr : a.title);
  const madePrivate = (a: AdminArtwork) => t(`“${a.title}” is private again.`, `«${name(a)}» أصبحت خاصة من جديد.`);
  const [deleting, setDeleting] = useState<AdminArtwork | null>(null);
  const [leaving, setLeaving] = useState('');
  useModalFocus(!!deleting, '.confirmation', () => setDeleting(null));
  const publication = async (a: AdminArtwork) => {
    const publish = a.status !== 'PUBLISHED' || a.hasUnpublishedChanges;
    start(a, publish ? 'publish' : 'unpublish');
    setError('');
    try {
      await request(`artworks/${a.id}/publication`, 'POST', { revision: a.revision, publish });
      setNotice(!publish ? madePrivate(a)
        : a.status === 'PUBLISHED' ? t(`Your edits to “${a.title}” are on display.`, `تعديلاتكِ على «${name(a)}» معروضة الآن.`)
          : t(`“${a.title}” is on display now.`, `«${name(a)}» معروضة الآن.`));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    finish();
  };
  const unpublish = async (a: AdminArtwork) => {
    start(a, 'unpublish');
    try {
      await request(`artworks/${a.id}/publication`, 'POST', { revision: a.revision, publish: false });
      setNotice(madePrivate(a));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    finish();
  };
  const reorder = async (a: AdminArtwork, direction: number) => {
    const index = works.findIndex((w) => w.id === a.id);
    const neighbor = works[index + direction];
    if (!neighbor) return;
    start(a, 'reorder');
    setError('');
    try {
      await request('reorder', 'POST', [
        { id: a.id, revision: a.revision, order: neighbor.order },
        { id: neighbor.id, revision: neighbor.revision, order: a.order },
      ]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please reload.');
    }
    finish();
  };
  const remove = async () => {
    if (!deleting) return;
    const gone = deleting;
    start(gone, 'delete');
    try {
      await request(`artworks/${gone.id}`, 'DELETE', { revision: gone.revision });
      setDeleting(null);
      setNotice(t(`“${gone.title}” was removed.`, `حُذفت «${name(gone)}».`));
      // The row fades away before the list closes over it.
      setLeaving(gone.id);
      await new Promise((done) => setTimeout(done, motionAllowed() ? 380 : 0));
      await load();
      setLeaving('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    finish();
  };
  return {busy, working, leaving, deleting, setDeleting, publication, unpublish, reorder, remove};
}
