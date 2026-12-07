'use client';
import { useCallback, useRef } from 'react';
import type { Room } from '@/lib/journey';
import { initialJourney } from '@/lib/journey';
import type { Runtime } from './types';

export type GalleryRuntime = ReturnType<typeof useGalleryRuntime>;
export function useGalleryRuntime(initialRoom: Room) {
  const surface = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const drag = useRef<{ x: number; y: number; pose: number } | null>(null);
  const journey = useRef(initialJourney());
  const runtime = useRef<Runtime>({
    pose: initialRoom === 'gallery' ? { x: 0, z: 1 } : { x: 0, z: 4.1 },
    velocity: 0,
    facing: 0,
    keys: new Set(),
    moveTo: null,
    camera: [0, 4, 12.3],
    look: [0, 2, -1],
    room: initialRoom,
  });
  const clearInput = useCallback(() => {
    runtime.current.keys.clear();
    runtime.current.stick = undefined;
    runtime.current.moveTo = null;
  }, []);
  return { runtime, surface, timers, drag, journey, clearInput };
}
