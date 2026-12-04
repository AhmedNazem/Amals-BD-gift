'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Artwork } from '@amal/shared';
import type { GalleryRuntime } from './use-gallery-runtime';
import { focusWork, returnFromWork, type Room } from '@/lib/journey';
import type { Snapshot } from './types';

export function useGallerySelection(
  artworks: Artwork[], initialSlug: string | undefined, ready: boolean,
  { runtime, journey, timers, surface, clearInput }: GalleryRuntime,
  setRoom: (room: Room) => void, setMenu: (open: boolean) => void,
) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [restore, setRestore] = useState<Snapshot | null>(null);
  const afterClose = useRef<(() => void) | null>(null);
  const saved = useRef<Snapshot | null>(null);
  const initiator = useRef<HTMLElement | null>(null);
  const hasFocusHistory = useRef(false);
  const initialOpened = useRef(false);
  const selected = artworks.find((a) => a.slug === selectedSlug) || null;
  const index = selected ? artworks.indexOf(selected) : -1;
  const select = useCallback(
    (slug: string, control?: string) => {
      const art = artworks.find((a) => a.slug === slug);
      if (!art) return;
      if (!saved.current) {
        saved.current = {
          pose: { ...runtime.current.pose },
          room: runtime.current.room,
          camera: [...runtime.current.camera],
          look: [...runtime.current.look],
        };
        initiator.current = (
          control ? document.getElementById(control) : document.activeElement
        ) as HTMLElement | null;
      }
      journey.current = focusWork(
        { ...journey.current, room: runtime.current.room, pose: { ...runtime.current.pose } },
        slug,
        control || 'open-menu',
      );
      clearInput();
      setMenu(false);
      setSelectedSlug(journey.current.selected);
      setRestore(null);
      const state = { ...window.history.state, amalFocused: true };
      if (hasFocusHistory.current) window.history.replaceState(state, '', `/gallery/${slug}`);
      else {
        window.history.pushState(state, '', `/gallery/${slug}`);
        hasFocusHistory.current = true;
      }
    },
    [artworks, clearInput],
  );
  const finishClose = useCallback(() => {
    journey.current = returnFromWork(journey.current);
    setSelectedSlug(journey.current.selected);
    clearInput();
    if (saved.current) {
      setRoom(journey.current.room);
      setRestore(saved.current);
      runtime.current.pose = { ...journey.current.pose };
      saved.current = null;
    }
    hasFocusHistory.current = false;
    if (afterClose.current) {
      const complete = afterClose.current;
      afterClose.current = null;
      complete();
      return;
    }
    timers.current.push(
      setTimeout(() => {
        const el = initiator.current;
        if (el?.isConnected && el.getClientRects().length && !el.closest('[inert]'))
          el.focus({ preventScroll: true });
        else if (journey.current.restoreFocus && document.getElementById(journey.current.restoreFocus)) {
          document.getElementById(journey.current.restoreFocus)?.focus({ preventScroll: true });
        } else surface.current?.focus({ preventScroll: true });
      }, 60),
    );
  }, [clearInput]);
  const closeWork = useCallback(() => {
    if (hasFocusHistory.current) window.history.back();
    else finishClose();
  }, [finishClose]);
  useEffect(() => {
    const pop = () => {
      const match = window.location.pathname.match(/^\/gallery\/([^/]+)$/);
      if (match) {
        const slug = decodeURIComponent(match[1]);
        if (artworks.some((a) => a.slug === slug)) {
          setSelectedSlug(slug);
          hasFocusHistory.current = true;
          return;
        }
      }
      finishClose();
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, [artworks, finishClose]);
  useEffect(() => {
    if (initialSlug && ready && !initialOpened.current) {
      initialOpened.current = true;
      select(initialSlug);
    }
  }, [initialSlug, ready, select]);
  return { selected, selectedSlug, index, restore, setRestore, select, closeWork, afterClose };
}
