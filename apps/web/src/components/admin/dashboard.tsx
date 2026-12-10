'use client';
import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import dynamic from 'next/dynamic';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { PrivateLetter } from './private-letter';
import { GallerySettingsForm } from './gallery-settings-form';
import { ArtworkEditor } from './artwork-editor';
import { Inbox } from './inbox';
import type { Tab } from './dashboard-types';
import { useDashboardData } from './use-dashboard-data';
import { useCollectionActions } from './use-collection-actions';
import { DashboardAuth } from './dashboard-auth';
import { DashboardSidebar } from './dashboard-sidebar';
import { DashboardCollection } from './dashboard-collection';
import { DeleteArtworkDialog } from './delete-artwork-dialog';
import { NoteEnvelope } from './note-envelope';
import { useDailyNote } from './use-daily-note';
import { rememberTab, tabFromAddress } from './dashboard-tab';
import { DashboardToasts } from './dashboard-toasts';
import { useViewScroll } from './use-view-scroll';
import { flushSync } from 'react-dom';
import { morph } from '@/lib/view-transition';
import { StudioGreeting } from './studio-greeting';
import { StudioWelcome, useStudioWelcome } from './studio-welcome';

const RoomStudio = dynamic(() => import('./room-studio'));

export function ArtistDashboard() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<Tab>(tabFromAddress);
  const [editor, setEditor] = useState<AdminArtwork | 'new' | null>(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [morphing, setMorphing] = useState('');
  // The painting she opens grows from its row into the editor, and shrinks back when she leaves.
  const openEditor = (value: AdminArtwork | 'new') => {
    flushSync(() => setMorphing(value === 'new' ? '' : value.id));
    morph(() => setEditor(value));
  };
  const closeEditor = () => morph(() => setEditor(null));
  const {owner, checking, works, total, settings, error, setError, load, signOut, loadMore} =
    useDashboardData(() => {
      setTab('collection');
      rememberTab('collection');
    });
  const {busy, working, leaving, deleting, setDeleting, publication, unpublish, reorder, remove} =
    useCollectionActions(works, load, setError, setNotice);
  useViewScroll(editor ? 'editor' : tab);
  // The welcome comes first on her first visit; the day's note waits until she has looked around.
  const welcome = useStudioWelcome();
  const daily = useDailyNote(owner?.role==='artist'?owner.email:null,!editor && !welcome.open,load);
  if (!owner) return <DashboardAuth {...{owner, checking, load, signOut, error}} />;
  return (
    <main className="admin-shell">
      <DashboardSidebar owner={owner} tab={tab} editing={!!editor} selectTab={(value) => {
        setEditor(null);
        setTab(value);
        rememberTab(value);
        setNotice('');
        setError('');
      }} signOut={signOut} openNote={daily.note ? () => daily.setOpen(true) : undefined} />
      <section className="admin-main">
        <header className="admin-topbar">
          <StudioGreeting />
          <span>
            <ShieldIcon />
            {t('Your private studio', 'مرسمكِ الخاص')}
          </span>
        </header>
        <div className="dashboard-view" key={editor ? 'editor' : tab} data-morph={(editor && editor !== 'new') || undefined}>
        {editor && settings ? (
          <ArtworkEditor
            key={editor === 'new' ? 'new' : editor.id}
            art={editor === 'new' ? undefined : editor}
            settings={settings}
            onClose={closeEditor}
            onSaved={async () => {
              closeEditor();
              setNotice(
                t(
                  'Draft saved. Preview it, then publish when you’re ready.',
                  'تم حفظ المسودة. عاينيها ثم انشريها عندما تكونين جاهزة.',
                ),
              );
              await load();
            }}
          />
        ) : tab === 'collection' ? (
          <DashboardCollection {...{works, total, busy, filter, setFilter, loadMore, query, setQuery}}
            loading={checking}
            actions={{setEditor: openEditor, setDeleting, publication, unpublish, reorder, working, leaving, morphing}} />
        ) : tab === 'studio' && settings ? <RoomStudio settings={settings} works={works} loadMore={works.length < total ? loadMore : undefined}/> : tab === 'inbox' ? <Inbox/> : tab === 'settings' && settings ? (
          <GallerySettingsForm
            key={settings.revision}
            settings={settings}
            onSaved={async () => {
              setNotice(t('Gallery details saved.', 'تم حفظ تفاصيل المعرض.'));
              await load();
            }}
          />
        ) : tab === 'letter' ? (
          <PrivateLetter onSaved={load} />
        ) : null}
        </div>
      </section>
      <DashboardToasts notice={notice} clearNotice={() => setNotice('')} error={error} clearError={() => setError('')} reload={load} signOut={signOut} />
      {deleting && <DeleteArtworkDialog {...{deleting, busy, remove}} cancel={() => setDeleting(null)} />}
      {welcome.open && <StudioWelcome onClose={welcome.close} />}
      {daily.note && daily.open && (
        <NoteEnvelope note={daily.note} onOpened={daily.markOpened} onClose={() => daily.setOpen(false)} />
      )}
    </main>
  );
}
function ShieldIcon() {
  return <LockKeyhole size={11} />;
}
