'use client';
import { useEffect, useLayoutEffect } from 'react';
import { useLanguage } from '@/lib/i18n';
import { useAdmin } from '../admin-context';
import { useCollectionActions } from '../use-collection-actions';
import { useCollectionAddress } from '../use-collection-address';
import { DashboardCollection } from '../dashboard-collection';
import { DeleteArtworkDialog } from '../delete-artwork-dialog';
import { AnimatePresence } from 'motion/react';
import { EditorPage } from './editor-page';
import { PageLoading } from './page-states';

/** Her collection at /admin, and each painting's editor at /admin/works/… opening over it. */
export function CollectionPage() {
  const { t } = useLanguage();
  const {works, total, counts, pagingAll, settings, checking, load, loadMore, loadRest, setNotice, setError, setEditing} = useAdmin();
  const {open, filter, setFilter, query, setQuery, morphing, openPainting, closePainting} = useCollectionAddress();
  const {busy, working, leaving, deleting, setDeleting, publication, unpublish, reorder, remove} =
    useCollectionActions(works, load, setError, setNotice);
  // Before paint, so the frame moves the page to its top in the same frame the editor appears.
  useLayoutEffect(() => { setEditing(!!open); }, [open, setEditing]);
  useEffect(() => () => setEditing(false), [setEditing]);
  return (
    <>
      <div className="dashboard-view" key={open ? 'editor' : 'collection'} data-morph={(open && open !== 'new') || undefined}>
        {open ? (settings ? (
          <EditorPage
            id={open}
            settings={settings}
            onClose={closePainting}
            onSaved={async () => {
              closePainting();
              setNotice(t(
                'Draft saved. Preview it, then publish when you’re ready.',
                'تم حفظ المسودة. عاينيها ثم انشريها عندما تكونين جاهزة.',
              ));
              await load();
            }}
          />
        ) : <PageLoading />) : (
          <DashboardCollection {...{works, total, counts, pagingAll, busy, filter, setFilter, loadMore, loadRest, query, setQuery}}
            loading={checking}
            actions={{setEditor: (art) => openPainting(art === 'new' ? 'new' : art.id),
              setDeleting, publication, unpublish, reorder, working, leaving, morphing}} />
        )}
      </div>
      <AnimatePresence>{deleting && <DeleteArtworkDialog key="delete" {...{deleting, busy, remove}} cancel={() => setDeleting(null)} />}</AnimatePresence>
    </>
  );
}
