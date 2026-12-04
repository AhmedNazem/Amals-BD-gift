'use client';
import { useState } from 'react';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';
import { request } from './api';

export function useCollectionActions(
  works: AdminArtwork[], load: () => Promise<void>,
  setError: (message: string) => void, setNotice: (message: string) => void,
) {
  const {t} = useLanguage();
  const [busy, setBusy] = useState('');
  const [deleting, setDeleting] = useState<AdminArtwork | null>(null);
  useModalFocus(!!deleting, '.confirmation', () => setDeleting(null));
  const publication = async (a: AdminArtwork) => {
    setBusy(a.id);
    setError('');
    try {
      await request(`artworks/${a.id}/publication`, 'POST', {
        revision: a.revision,
        publish: a.status !== 'PUBLISHED' || a.hasUnpublishedChanges,
      });
      setNotice(t('Your collection is up to date.', 'أعمالكِ محدّثة الآن.'));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  const unpublish = async (a: AdminArtwork) => {
    setBusy(a.id);
    try {
      await request(`artworks/${a.id}/publication`, 'POST', { revision: a.revision, publish: false });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  const reorder = async (a: AdminArtwork, direction: number) => {
    const index = works.findIndex((w) => w.id === a.id);
    const neighbor = works[index + direction];
    if (!neighbor) return;
    setBusy(a.id);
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
    setBusy('');
  };
  const remove = async () => {
    if (!deleting) return;
    setBusy(deleting.id);
    try {
      await request(`artworks/${deleting.id}`, 'DELETE', { revision: deleting.revision });
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    }
    setBusy('');
  };
  return {busy, deleting, setDeleting, publication, unpublish, reorder, remove};
}
