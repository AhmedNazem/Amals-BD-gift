'use client';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RoomLayout } from '@amal/shared';
import { initialLayout } from '@/lib/room-layout';
import { request } from './api';
import { roomState, type StoredRoom } from './room-state';

export type RoomAction = 'save' | 'publish' | 'restore';

/** Room Studio's layout: loaded from the studio, changed as she works, then saved, published or restored. */
export function useRoomDraft() {
  const { t } = useTranslation('adminRoom');
  const [saved, setSaved] = useState<StoredRoom | null>(null),
    [layout, setLayout] = useState(initialLayout),
    [message, setMessage] = useState(''),
    [working, setWorking] = useState<RoomAction | null>(null),
    [done, setDone] = useState<RoomAction | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let live = true;
    request<StoredRoom>('room')
      .then((s) => { if (live) { setSaved(s); setLayout(s.roomDraft ?? s.roomLayout ?? initialLayout); } })
      .catch((e) => { if (live) setMessage(e.message); });
    return () => { live = false; clearTimeout(settle.current); };
  }, []);
  const change = (patch: Partial<RoomLayout>) => {
    setMessage('');
    setLayout((old) => ({ ...old, ...patch }));
  };
  const commit = async (action: RoomAction): Promise<boolean> => {
    if (!saved || working) return false;
    setWorking(action); setDone(null); clearTimeout(settle.current);
    try {
      const s = await request<StoredRoom>('room', 'PATCH', { action, revision: saved.roomRevision, layout });
      setSaved(s);
      setLayout(s.roomDraft ?? initialLayout);
      setMessage(t(action === 'save' ? 'saved' : action === 'publish' ? 'published' : 'restored'));
      // The button shows its drawn check for a moment, as the other save buttons do.
      setDone(action);
      settle.current = setTimeout(() => setDone(null), 2400);
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t('saveFailed'));
      return false;
    } finally {
      setWorking(null);
    }
  };
  return { saved, layout, change, commit, message, setMessage, working, done, state: roomState(saved, layout) };
}
