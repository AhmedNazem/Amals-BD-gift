'use client';
import { useIsPresent } from 'motion/react';
import * as m from 'motion/react-m';
import { quick } from '@/lib/motion';

/**
 * A wall row's painting. A new one settles in as the old one fades, both in the same frame. Only the picture that
 * stays carries the view-transition name, so a swap's glide never finds two pictures with one name.
 */
export function RowPicture({ id, src, arrive = true }: { id: string; src: string; arrive?: boolean }) {
  const present = useIsPresent();
  const glide = present ? { viewTransitionName: `row-${id}`, viewTransitionClass: 'room-swap' } : {};
  return <m.img src={src} alt="" style={glide as object} transition={quick}
    initial={arrive ? { opacity: 0, scale: 1.08 } : false} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} />;
}
