'use client';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork, Artwork, GallerySettings, RoomLayout } from '@amal/shared';
import { cabinetSize, initialLayout } from '@/lib/room-layout';
import { request } from './api';
type Stored = {
  roomLayout: RoomLayout | null;
  roomDraft: RoomLayout | null;
  roomPrevious: RoomLayout | null;
  roomRevision: number;
};
import { RoomFloorPlan } from './room-floor-plan';
import { RoomLayoutFields } from './room-layout-fields';
import { RoomWalkthrough } from './room-walkthrough';
import { motionAllowed } from '@/lib/view-transition';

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
  const [saved, setSaved] = useState<Stored | null>(null),
    [layout, setLayout] = useState(initialLayout),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [preview, setPreview] = useState(false),
    [active, setActive] = useState<number | null>(null);
  const collection = useMemo(
    () =>
      works.filter(
        (a): a is AdminArtwork & { image: Artwork['image'] } =>
          !!a.image && (a.status === 'PUBLISHED' || (layout.entranceSlots ?? [layout.featured]).includes(a.id)),
      ),
    [works, layout.featured, layout.entranceSlots],
  );
  useEffect(() => {
    let active = true;
    request<Stored>('room')
      .then((s) => {
        if (active) {
          setSaved(s);
          setLayout(s.roomDraft ?? s.roomLayout ?? initialLayout);
        }
      })
      .catch((e) => setMessage(e.message));
    return () => {
      active = false;
    };
  }, []);
  const change = (patch: Partial<RoomLayout>) => {
    setMessage('');
    setLayout((old) => ({ ...old, ...patch }));
  };
  // Tapping a wall position on the drawing brings its choice into view and opens it for the keyboard.
  const choose = (position: number) => {
    const field = document.getElementById(`wall-position-${position}`);
    field?.scrollIntoView({ block: 'center', behavior: motionAllowed() ? 'smooth' : 'auto' });
    field?.focus({ preventScroll: true });
  };
  const size = cabinetSize(layout);
  const crescent = layout.shape === 'crescent';
  const blocked = !crescent && layout.cabinetZ - size.z / 2 < -4.3 && layout.cabinetX + size.x / 2 > 1.55;
  const commit = async (action: 'save' | 'publish' | 'restore') => {
    if (!saved || busy) return;
    setBusy(true);
    try {
      const s = await request<Stored>('room', 'PATCH', { action, revision: saved.roomRevision, layout });
      setSaved(s);
      setLayout(s.roomDraft ?? initialLayout);
      setMessage(
        t(action === 'save' ? 'saved' : action === 'publish' ? 'published' : 'restored'),
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t('saveFailed'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="room-studio">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1>{t('heading')}</h1>
          <p>{t('intro')}</p>
        </div>
      </header>
      <div className="studio-grid" inert={!saved || busy}>
        <RoomFloorPlan layout={layout} works={works} blocked={blocked} change={change} active={active} choose={choose} />
        <RoomLayoutFields layout={layout} works={works} change={change} onActive={setActive} />
      </div>
      {loadMore && <button className="button outline studio-more" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await loadMore(); } catch { setMessage(t('loadFailed')); }
        finally { setBusy(false); }
      }}>{t('loadMore')}</button>}
      {blocked && <p role="alert" className="admin-message error">{t('blocked')}</p>}
      {collection.some(a => a.status === 'DRAFT') && (
        <p className="studio-note">{t('draftSelected')}</p>
      )}
      <div className="studio-actions">
        <button className="button outline" disabled={busy || blocked || !saved} onClick={() => commit('save')}>
          {t('saveDraft')}
        </button>
        <button className="button outline" disabled={blocked || !saved} onClick={() => setPreview(true)}>
          {t('walk')}
        </button>
        <button className="button dark" disabled={busy || blocked || !saved} onClick={() => commit('publish')}>
          {t('publish')}
        </button>
        {saved?.roomPrevious && (
          <button className="text-link" disabled={busy} onClick={() => commit('restore')}>
            {t('restore')}
          </button>
        )}
      </div>
      <p role="status" className="studio-status">{message}</p>
      {preview && <RoomWalkthrough settings={settings} layout={layout} artworks={collection} onClose={() => setPreview(false)} />}
    </section>
  );
}
