import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { entranceWorks, hallPositions } from '../../lib/entrance-works';

/** The five wall positions: her choice once made; before that, the published paintings the room would hang. */
export function slotsFor(layout: RoomLayout, works: AdminArtwork[]): (string | null)[] {
  const hung = layout.entranceSlots ?? entranceWorks(works.filter(work =>
    work.image && (work.status === 'PUBLISHED' || work.id === layout.featured)), layout).map(work => work?.id ?? null);
  // The ateliers hang paintings in order along their walls, so only the hall spreads a room of three.
  return layout.shape === 'crescent' ? hallPositions(hung) : [0, 1, 2, 3, 4].map(i => hung[i] ?? null);
}
