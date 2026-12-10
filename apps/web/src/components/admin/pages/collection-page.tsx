'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { morph } from '@/lib/view-transition';
import { useAdmin } from '../admin-context';
import { ArtworkEditor } from '../artwork-editor';
import { useCollectionActions } from '../use-collection-actions';
import { DashboardCollection } from '../dashboard-collection';
import { DeleteArtworkDialog } from '../delete-artwork-dialog';

/** Her collection, and the painting editor that opens over it. */
export function CollectionPage() {
  const { t } = useLanguage();
  const {works, total, settings, checking, load, loadMore, setNotice, setError, setEditing, visit} = useAdmin();
  const [editor, setEditor] = useState<AdminArtwork | 'new' | null>(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [morphing, setMorphing] = useState('');
  // The painting she opens grows from its row into the editor, and shrinks back when she leaves.
  const openEditor = (value: AdminArtwork | 'new') => {
    flushSync(() => setMorphing(value === 'new' ? '' : value.id));
    morph(() => setEditor(value));
  };
  const closeEditor = () => morph(() => setEditor(null));
  const {busy, working, leaving, deleting, setDeleting, publication, unpublish, reorder, remove} =
    useCollectionActions(works, load, setError, setNotice);
  // Before paint, so the frame moves the page to its top in the same frame the editor appears.
  useLayoutEffect(() => { setEditing(!!editor); }, [editor, setEditing]);
  useEffect(() => () => setEditing(false), [setEditing]);
  // Pressing "Your collection" in the menu while a painting is open returns to the list.
  const seen = useRef(visit);
  useEffect(() => {
    if (seen.current === visit) return;
    seen.current = visit;
    setEditor(null);
  }, [visit]);
  return (
    <>
      <div className="dashboard-view" key={editor ? 'editor' : 'collection'} data-morph={(editor && editor !== 'new') || undefined}>
        {editor && settings ? (
          <ArtworkEditor
            key={editor === 'new' ? 'new' : editor.id}
            art={editor === 'new' ? undefined : editor}
            settings={settings}
            onClose={closeEditor}
            onSaved={async () => {
              closeEditor();
              setNotice(t(
                'Draft saved. Preview it, then publish when you’re ready.',
                'تم حفظ المسودة. عاينيها ثم انشريها عندما تكونين جاهزة.',
              ));
              await load();
            }}
          />
        ) : (
          <DashboardCollection {...{works, total, busy, filter, setFilter, loadMore, query, setQuery}}
            loading={checking}
            actions={{setEditor: openEditor, setDeleting, publication, unpublish, reorder, working, leaving, morphing}} />
        )}
      </div>
      {deleting && <DeleteArtworkDialog {...{deleting, busy, remove}} cancel={() => setDeleting(null)} />}
    </>
  );
}
