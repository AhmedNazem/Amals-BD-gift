'use client';
import { useEffect, useRef, type PointerEvent } from 'react';
import type { Artwork } from '@amal/shared';
import type { GalleryRuntime } from './use-gallery-runtime';
import type { Room } from '@/lib/journey';
import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { menuOffset, wallEnd } from '@/lib/scene-motion';

type InputOptions = {
  artworks: Artwork[];
  room: Room;
  paused: boolean;
  selectedSlug: string | null;
  index: number;
  menu: boolean;
  near: string | null;
  select: (slug: string, control?: string) => void;
  closeWork: () => void;
  setMenu: (open: boolean) => void;
};

export function useGalleryInput(
  {artworks, room, paused, selectedSlug, index, menu, near, select, closeWork, setMenu}: InputOptions,
  {runtime, surface, drag, clearInput}: GalleryRuntime,
) {
  const nearRef = useRef(near);
  nearRef.current = near;
  const endOfWall = wallEnd(artworks.length);
  useEffect(() => {
    if (!paused && !selectedSlug) return;
    clearInput();
  }, [paused, selectedSlug, clearInput]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : document.activeElement;
      if (event.defaultPrevented || event.isComposing) return;
      if (
        target?.closest(
          'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]',
        ) &&
        !(event.key === 'Escape' && menu)
      )
        return;
      if (event.key === 'Escape') {
        if (selectedSlug) {
          event.preventDefault();
          closeWork();
        } else if (menu) setMenu(false);
        return;
      }
      if (
        selectedSlug &&
        !event.repeat &&
        !event.ctrlKey &&
        !event.metaKey &&
        ['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(event.key)
      ) {
        event.preventDefault();
        const pair = artworkNeighbors(artworks, index);
        const next = ['ArrowLeft', 'a'].includes(event.key) ? pair.previous : pair.next;
        if (next) select(next.slug);
        return;
      }
      if (paused || selectedSlug || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      if (
        active !== document.body &&
        active !== surface.current &&
        !surface.current?.contains(active) &&
        !active?.closest('.accessible-artworks,.gallery-header')
      )
        return;
      if (event.key === 'Shift') { runtime.current.keys.add('Shift'); return; }
      if (event.key === 'Enter' && nearRef.current && !active?.closest('button,a')) {
        event.preventDefault();
        select(nearRef.current);
        return;
      }
      const code = event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key;
      if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(code)) {
        event.preventDefault();
        if (event.repeat && !runtime.current.keys.has(code)) return;
        runtime.current.keys.add(code);
      }
    };
    const up = (event: KeyboardEvent) => {
      runtime.current.keys.delete(
        event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key,
      );
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', up);
    };
  }, [paused, selectedSlug, menu, select, closeWork, artworks, index]);
  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || runtime.current.room !== 'gallery' || paused || selectedSlug) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const current = runtime.current.moveTo?.x ?? runtime.current.pose.x;
      runtime.current.moveTo = {
        x: Math.max(-2.8, Math.min(endOfWall + menuOffset, current + delta * 0.013)),
        z: 1,
      };
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [paused, selectedSlug, endOfWall]);
  const pointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (room === 'gallery' && !paused && !selectedSlug) {
      drag.current = { x: e.clientX, y: e.clientY, pose: runtime.current.pose.x };
    }
  };
  const pointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || paused || selectedSlug) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 8) {
      const unitsPerPixel = e.pointerType === 'touch' ? 8.2 / e.currentTarget.clientWidth : .022;
      runtime.current.moveTo = {
        x: Math.max(-2.8, Math.min(endOfWall + menuOffset, drag.current.pose - dx * unitsPerPixel)),
        z: 1,
      };
    }
  };
  return { pointerDown, pointerMove };
}
