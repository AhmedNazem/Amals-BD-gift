import type { RoomLayout } from '@amal/shared';
import { initialLayout } from '../../lib/room-layout';

export type StoredRoom = {
  roomLayout: RoomLayout | null;
  roomDraft: RoomLayout | null;
  roomPrevious: RoomLayout | null;
  roomRevision: number;
};
export type RoomState = 'loading' | 'unsaved' | 'draft' | 'live';

const key = (room: RoomLayout) => JSON.stringify([
  room.shape, room.cabinetX, room.cabinetZ, room.turned, room.roseScale, room.featured, room.entranceSlots ?? null,
]);

/** Two layouts describe the same room, however their fields were ordered. */
export const sameRoom = (a: RoomLayout, b: RoomLayout) => key(a) === key(b);

/** Where her room stands: changed since saving, saved but private, or what visitors see. */
export function roomState(saved: StoredRoom | null, layout: RoomLayout): RoomState {
  if (!saved) return 'loading';
  const live = saved.roomLayout ?? initialLayout;
  if (!sameRoom(layout, saved.roomDraft ?? live)) return 'unsaved';
  return sameRoom(layout, live) ? 'live' : 'draft';
}
