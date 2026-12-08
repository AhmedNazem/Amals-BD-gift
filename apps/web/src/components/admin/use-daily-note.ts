'use client';
import { useCallback, useEffect, useState } from 'react';
import { request } from './api';

export type DailyNote = {
  illustration?:string|null;
  position: number;
  total?: number;
  day: string;
  text: string;
  textAr: string;
  signature: string;
  signatureAr: string;
  openedAt: string | null;
};

/** Today's note for the signed-in artist. The envelope opens by itself until she has opened today's note once. */
export function useDailyNote(enabled: boolean) {
  const [note, setNote] = useState<DailyNote | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    request<{ note: DailyNote | null }>('notes/today')
      .then((data) => {
        if (!live) return;
        setNote(data.note);
        if (data.note && !data.note.openedAt) setOpen(true);
      })
      // A note that cannot load must never get in the way of her work.
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [enabled]);
  const markOpened = useCallback(() => {
    setNote((current) => (current && !current.openedAt ? { ...current, openedAt: new Date().toISOString() } : current));
    request('notes/today/opened', 'POST', {}).catch(() => {});
  }, []);
  return { note, open, setOpen, markOpened };
}

export const noteText = (note: DailyNote, lang: string) => ({
  body: lang === 'ar' ? note.textAr || note.text : note.text || note.textAr,
  signature: lang === 'ar' ? note.signatureAr || note.signature : note.signature || note.signatureAr,
});
