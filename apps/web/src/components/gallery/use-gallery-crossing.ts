'use client';
import { useCallback, useRef, useState } from 'react';
import type { GalleryRuntime } from './use-gallery-runtime';
import type { RoomLayout } from '@amal/shared';
import type { Snapshot } from './types';
import { atArc, exitAngle } from '@/lib/crescent';
import { changeRoom as transitionRoom, type Room } from '@/lib/journey';
import { useLanguage } from '@/lib/i18n';

export function useGalleryCrossing(
  layout: RoomLayout | null | undefined, reduced: boolean,
  {runtime, journey, timers, surface, clearInput, drag}: GalleryRuntime,
  setRoom: (room: Room) => void, setMenu: (open: boolean) => void,
  setRestore: (value: Snapshot | null) => void,
) {
  const { href } = useLanguage();
  const [cover, setCover] = useState(false);
  const [crossing, setCrossing] = useState(0);
  const switching = useRef(false);
  const changeRoom = useCallback(
    (destination: Room) => {
      if (switching.current || destination === runtime.current.room) return;
      switching.current = true;
      clearInput();
      setMenu(false);
      setCover(true);
      setCrossing((n) => n + 1);
      timers.current.push(
        setTimeout(
          () => {
            journey.current = transitionRoom({ ...journey.current, room: runtime.current.room }, destination);
            setRoom(journey.current.room);
            runtime.current.room = destination;
            runtime.current.pose = destination === 'gallery' ? { x: 0, z: 1 } : (layout?.shape ?? 'crescent') === 'crescent' ? atArc(exitAngle - .24) : { x: 0, z: -4.6 };
            setRestore(null);
            window.history.replaceState(
              { ...window.history.state, amalFocused: false },
              '',
              destination === 'gallery' ? href('/?room=gallery') : href('/'),
            );
            timers.current.push(
              setTimeout(
                () => {
                  setCover(false);
                  switching.current = false;
                  surface.current?.focus({ preventScroll: true });
                },
                reduced ? 98 : 560,
              ),
            );
          },
          reduced ? 38 : 386,
        ),
      );
    },
    [clearInput, reduced, layout?.shape, href],
  );
  const door = useCallback(
    () => changeRoom(runtime.current.room === 'home' ? 'gallery' : 'home'),
    [changeRoom],
  );
  const openGalleryEnd = useCallback(() => {
    clearInput();
    drag.current = null;
    setMenu(true);
  }, [clearInput]);
  return { cover, crossing, changeRoom, door, openGalleryEnd };
}
