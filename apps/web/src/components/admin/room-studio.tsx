'use client';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork, Artwork, GallerySettings } from '@amal/shared';
import { cabinetSize } from '@/lib/room-layout';
import { motionAllowed } from '@/lib/view-transition';
import { RoomFloorPlan } from './room-floor-plan';
import { RoomLayoutFields } from './room-layout-fields';
import { RoomWalkthrough } from './room-walkthrough';
import { SaveLabel } from './save-label';
import { LeaveDraftDialog } from './leave-draft-dialog';
import { AnimatePresence } from 'motion/react';
import { useDraftNavigation } from './use-draft-navigation';
import { useRoomDraft, type RoomAction } from './use-room-draft';
import { roomChanges } from './room-changes';
import { PublishDialog, PublishedNotice } from './room-publish';

export default function RoomStudio({
  settings,
  works,
  loadMore,
}: {
  settings: GallerySettings;
  works: AdminArtwork[];
  loadMore?: () => Promise<void>;
}) {
  const { t } = useTranslation('adminRoom');
  const { saved, layout, change, commit, message, setMessage, working, done, state } = useRoomDraft();
  const [loading, setLoading] = useState(false),
    [preview, setPreview] = useState(false),
    [active, setActive] = useState<number | null>(null),
    [picking, setPicking] = useState<number | null>(null),
    [confirming, setConfirming] = useState(false),
    [undoable, setUndoable] = useState(false);
  const busy = loading || !!working;
  const navigation = useDraftNavigation(state === 'unsaved' || !!working);
  const label = (action: RoomAction) => working === action ? 'saving' : done === action ? 'saved' : 'idle';
  const collection = useMemo(
    () =>
      works.filter(
        (a): a is AdminArtwork & { image: Artwork['image'] } =>
          !!a.image && (a.status === 'PUBLISHED' || (layout.entranceSlots ?? [layout.featured]).includes(a.id)),
      ),
    [works, layout.featured, layout.entranceSlots],
  );
  // Tapping a wall position on the drawing opens its picture sheet and brings it into view.
  const choose = (position: number) => {
    setPicking(position);
    requestAnimationFrame(() => document.getElementById(`wall-position-${position}`)?.parentElement
      ?.scrollIntoView({ block: 'nearest', behavior: motionAllowed() ? 'smooth' : 'auto' }));
  };
  const size = cabinetSize(layout);
  const crescent = layout.shape === 'crescent';
  const blocked = !crescent && layout.cabinetZ - size.z / 2 < -4.3 && layout.cabinetX + size.x / 2 > 1.55;
  // The studio refuses to publish a room that shows a draft painting, so say so before she tries.
  const draftPlaced = collection.some((a) => a.status === 'DRAFT');
  const publish = async () => {
    setConfirming(false);
    // The notice below says it and offers Undo, so the line under the buttons stays quiet.
    if (await commit('publish')) { setMessage(''); setUndoable(true); }
  };
  const undo = async () => { setUndoable(false); await commit('restore'); };
  return (
    <section className="room-studio">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1>{t('heading')}</h1>
          <p>{t('intro')}</p>
          {state !== 'loading' && <p className={`room-state ${state}`}><i aria-hidden="true" />
            {t(state === 'unsaved' ? 'stateUnsaved' : state === 'draft' ? 'stateDraft' : 'stateLive')}</p>}
        </div>
      </header>
      <div className="studio-grid" inert={!saved || busy}>
        <RoomFloorPlan layout={layout} works={works} blocked={blocked} change={change} active={picking ?? active} choose={choose} />
        <RoomLayoutFields {...{ layout, works, change, picking, setPicking }} onActive={setActive} />
      </div>
      {loadMore && <button className="button outline studio-more" disabled={busy} onClick={async () => {
        setLoading(true);
        try { await loadMore(); } catch { setMessage(t('loadFailed')); }
        finally { setLoading(false); }
      }}>{t('loadMore')}</button>}
      {blocked && <p role="alert" className="admin-message error">{t('blocked')}</p>}
      {draftPlaced && <p className="studio-note" id="room-draft-note">{t('draftSelected')}</p>}
      {/* Save and Publish form the bar that stays within reach on phones; the walkthrough and restore follow. */}
      <div className="studio-footer"><div className="studio-actions">
        <button className="button outline" disabled={busy || blocked || !saved} onClick={() => commit('save')}
          data-state={label('save') === 'idle' ? undefined : label('save')}>
          <SaveLabel state={label('save')} idle={t('saveDraft')} saving={t('saving')} saved={t('doneSaved')} />
        </button>
        <button className="button dark" disabled={busy || blocked || draftPlaced || !saved || state === 'live'}
          onClick={() => { setUndoable(false); setConfirming(true); }}
          aria-describedby={draftPlaced ? 'room-draft-note' : undefined}
          data-state={label('publish') === 'idle' ? undefined : label('publish')}>
          <SaveLabel state={label('publish')} idle={t('publish')} saving={t('publishing')} saved={t('donePublished')} />
        </button>
      </div><div className="studio-secondary">
        <button className="button outline" disabled={blocked || !saved} onClick={() => setPreview(true)}>
          {t('walk')}
        </button>
        {saved?.roomPrevious && (
          <button className="text-link" disabled={busy} onClick={() => commit('restore')}>
            {t('restore')}
          </button>
        )}
      </div></div>
      <p role="status" className="studio-status">{message}</p>
      <AnimatePresence>{navigation.pending && <LeaveDraftDialog key="leave" plain stay={navigation.stay} discard={navigation.discard} saving={!!working} />}</AnimatePresence>
      <AnimatePresence>{confirming && <PublishDialog key="publish" changes={roomChanges(saved?.roomLayout ?? null, layout, works)}
        works={works} publish={publish} cancel={() => setConfirming(false)} />}</AnimatePresence>
      <PublishedNotice open={undoable} undo={undo} close={() => setUndoable(false)} busy={busy} />
      {preview && <RoomWalkthrough settings={settings} layout={layout} artworks={collection} onClose={() => setPreview(false)} />}
    </section>
  );
}
