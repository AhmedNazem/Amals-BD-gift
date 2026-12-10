'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork, Artwork, GallerySettings, RoomLayout } from '@amal/shared';
import { cabinetSize, initialLayout } from '@/lib/room-layout';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
type Stored = {
  roomLayout: RoomLayout | null;
  roomDraft: RoomLayout | null;
  roomPrevious: RoomLayout | null;
  roomRevision: number;
};
import { RoomFloorPlan } from './room-floor-plan';
import { RoomLayoutFields } from './room-layout-fields';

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
  const { href } = useLanguage();
  const [saved, setSaved] = useState<Stored | null>(null),
    [layout, setLayout] = useState(initialLayout),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [preview, setPreview] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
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
  useEffect(() => {
    if (!preview) return;
    const ready = (e: MessageEvent) => {
      if (
        e.origin === location.origin &&
        e.source === frame.current?.contentWindow &&
        e.data === 'amal-preview-ready'
      ) {
        frame.current.contentWindow?.postMessage(
          {
            type: 'amal-room-preview',
            data: {
              settings: { ...settings, roomLayout: layout },
              artworks: collection,
              total: collection.length,
            },
          },
          location.origin,
        );
      }
    };
    window.addEventListener('message', ready);
    return () => window.removeEventListener('message', ready);
  }, [preview, layout, collection, settings]);
  const change = (patch: Partial<RoomLayout>) => {
    setMessage('');
    setLayout((old) => ({ ...old, ...patch }));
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
      <h1>{t('title')}</h1>
      <p>{t('intro')}</p>
      <div className="studio-grid" inert={!saved || busy}>
        <RoomFloorPlan layout={layout} blocked={blocked} change={change} />
        <RoomLayoutFields layout={layout} works={works} change={change} />
      </div>
      {loadMore && <button className="text-link" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await loadMore(); } catch { setMessage(t('loadFailed')); }
        finally { setBusy(false); }
      }}>{t('loadMore')}</button>}
      {blocked && <p role="alert">{t('blocked')}</p>}
      {collection.some(a => a.status === 'DRAFT') && (
        <p>{t('draftSelected')}</p>
      )}
      <div className="studio-actions">
        <button className="button" disabled={busy || blocked || !saved} onClick={() => commit('save')}>
          {t('saveDraft')}
        </button>
        <button className="button" disabled={blocked || !saved} onClick={() => setPreview(true)}>
          {t('walk')}
        </button>
        <button className="button" disabled={busy || blocked || !saved} onClick={() => commit('publish')}>
          {t('publish')}
        </button>
        {saved?.roomPrevious && (
          <button className="text-link" disabled={busy} onClick={() => commit('restore')}>
            {t('restore')}
          </button>
        )}
      </div>
      <p role="status">{message}</p>
      {preview && (
        <div className="studio-preview">
          <iframe ref={frame} title={t('previewTitle')} src={href('/admin/room-preview')} />
          <button className="button" onClick={() => setPreview(false)}>
            {t('back')}
          </button>
        </div>
      )}
    </section>
  );
}
