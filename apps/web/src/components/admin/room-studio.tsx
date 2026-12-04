'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AdminArtwork, Artwork, GallerySettings, RoomLayout } from '@amal/shared';
import { cabinetSize, initialLayout } from '@/lib/room-layout';
import { request } from './api';
type Stored = {
  roomLayout: RoomLayout | null;
  roomDraft: RoomLayout | null;
  roomPrevious: RoomLayout | null;
  roomRevision: number;
};
export default function RoomStudio({
  settings,
  works,
}: {
  settings: GallerySettings;
  works: AdminArtwork[];
}) {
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
          !!a.image && (a.status === 'PUBLISHED' || a.id === layout.featured),
      ),
    [works, layout.featured],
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
        action === 'save'
          ? 'Private draft saved.'
          : action === 'publish'
            ? 'Room published.'
            : 'Previous room restored.',
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not save the room.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="room-studio">
      <h1>Room Studio</h1>
      <p>Arrange the atelier, then walk through your private draft.</p>
      <div className="studio-grid">
        {crescent ? (
          <div
            className="studio-plan crescent-plan"
            aria-label="Curved entrance with three painting stations"
          >
            <svg viewBox="0 0 280 180" role="img" aria-label="Crescent Gallery floor plan">
              <path
                d="M18 145 A126 126 0 0 1 262 145 L211 145 A76 76 0 0 0 69 145Z"
                fill="#d8cdbb"
                stroke="#524a41"
                strokeWidth="5"
              />
              <path
                d="M43 143 A100 100 0 0 1 237 143"
                fill="none"
                stroke="#726250"
                strokeWidth="2"
                strokeDasharray="3 5"
              />
              <text x="20" y="169">
                Entrance
              </text>
              <text x="203" y="169">
                Gallery ↗
              </text>
            </svg>
          </div>
        ) : (
          <div
            className="studio-plan"
            aria-label="Atelier floor plan. Tap to place the cabinet."
            onPointerDown={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              change({
                cabinetX: Math.max(
                  -3.45,
                  Math.min(3.45, Math.round((((e.clientX - rect.left) / rect.width) * 10 - 5) * 10) / 10),
                ),
                cabinetZ: Math.max(
                  -4,
                  Math.min(2, Math.round((((e.clientY - rect.top) / rect.height) * 14 - 8.4) * 10) / 10),
                ),
              });
            }}
          >
            <span className="studio-exit">Gallery ↗</span>
            <span
              className={'studio-cabinet' + (blocked ? ' blocked' : '')}
              style={{
                left: (layout.cabinetX + 5) * 10 + '%',
                top: ((layout.cabinetZ + 8.4) / 14) * 100 + '%',
                width: size.x * 10 + '%',
                height: (size.z / 14) * 100 + '%',
              }}
            >
              Cabinet
            </span>
            <span className="studio-start">Entrance</span>
          </div>
        )}
        <div className="studio-fields">
          <label>
            Floor plan
            <select
              value={layout.shape}
              onChange={(e) => change({ shape: e.target.value as RoomLayout['shape'] })}
            >
              <option value="crescent">Crescent Gallery</option>
              <option value="wide">Wide atelier</option>
              <option value="intimate">Intimate atelier</option>
            </select>
          </label>
          <label>
            Featured painting
            <select
              value={layout.featured ?? ''}
              onChange={(e) => change({ featured: e.target.value || null })}
            >
              <option value="">First published work</option>
              {works
                .filter((a) => a.image)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                    {a.status === 'DRAFT' ? ' · draft' : ''}
                  </option>
                ))}
            </select>
          </label>
          {!crescent && (
            <>
              <label>
                Cabinet across
                <input
                  type="range"
                  min="-3.45"
                  max="3.45"
                  step=".05"
                  value={layout.cabinetX}
                  onChange={(e) => change({ cabinetX: +e.target.value })}
                />
              </label>
              <label>
                Cabinet depth
                <input
                  type="range"
                  min="-4"
                  max="2"
                  step=".05"
                  value={layout.cabinetZ}
                  onChange={(e) => change({ cabinetZ: +e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={layout.turned}
                  onChange={(e) => change({ turned: e.target.checked })}
                />{' '}
                Turn cabinet sideways
              </label>
              <label>
                Rose height
                <input
                  type="range"
                  min=".14"
                  max=".31"
                  step=".01"
                  value={layout.roseScale}
                  onChange={(e) => change({ roseScale: +e.target.value })}
                />
              </label>
            </>
          )}
        </div>
      </div>
      {blocked && <p role="alert">The cabinet blocks the gallery entrance. Move it toward the center.</p>}
      {layout.featured && collection.find((a) => a.id === layout.featured)?.status === 'DRAFT' && (
        <p>Publish this featured artwork before publishing the room.</p>
      )}
      <div className="studio-actions">
        <button className="button" disabled={busy || blocked || !saved} onClick={() => commit('save')}>
          Save draft
        </button>
        <button className="button" disabled={blocked || !saved} onClick={() => setPreview(true)}>
          Walk through draft
        </button>
        <button className="button" disabled={busy || blocked || !saved} onClick={() => commit('publish')}>
          Publish room
        </button>
        {saved?.roomPrevious && (
          <button className="text-link" disabled={busy} onClick={() => commit('restore')}>
            Restore previous room
          </button>
        )}
      </div>
      <p role="status">{message}</p>
      {preview && (
        <div className="studio-preview">
          <iframe ref={frame} title="Private room walkthrough" src="/admin/room-preview" />
          <button className="button" onClick={() => setPreview(false)}>
            Back to editing
          </button>
        </div>
      )}
    </section>
  );
}
