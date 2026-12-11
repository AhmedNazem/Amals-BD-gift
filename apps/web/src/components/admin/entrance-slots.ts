import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { entranceWorks } from '../../lib/entrance-works';

/** The three wall positions: her choice once made; before that, the published paintings the room would hang. */
export function slotsFor(layout: RoomLayout, works: AdminArtwork[]): (string | null)[] {
  if (layout.entranceSlots) return layout.entranceSlots;
  const hung = entranceWorks(works.filter(work => work.image && (work.status === 'PUBLISHED' || work.id === layout.featured)), layout);
  return [0, 1, 2].map(i => hung[i]?.id ?? null);
}
