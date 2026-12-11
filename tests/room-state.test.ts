import { expect, it } from 'vitest';
import type { RoomLayout } from '@amal/shared';
import { roomState, sameRoom } from '../apps/web/src/components/admin/room-state';

const room = (patch: Partial<RoomLayout> = {}): RoomLayout =>
  ({ shape: 'crescent', cabinetX: -3.1, cabinetZ: -3.5, turned: false, roseScale: .23, featured: null, entranceSlots: ['a', 'b', null], ...patch });
const stored = (live: RoomLayout | null, draft: RoomLayout | null) => ({ roomLayout: live, roomDraft: draft, roomPrevious: null, roomRevision: 1 });

it('treats the same room as the same, whatever order the fields arrive in', () => {
  const a = room();
  const b = { entranceSlots: ['a', 'b', null], featured: null, roseScale: .23, turned: false, cabinetZ: -3.5, cabinetX: -3.1, shape: 'crescent' } as RoomLayout;
  expect(sameRoom(a, b)).toBe(true);
  expect(sameRoom(a, room({ entranceSlots: ['b', 'a', null] }))).toBe(false);
  expect(sameRoom(room({ entranceSlots: undefined }), room({ entranceSlots: undefined }))).toBe(true);
});

it('says nothing until the room has loaded', () => {
  expect(roomState(null, room())).toBe('loading');
});

it('notices unsaved changes against the saved draft', () => {
  expect(roomState(stored(room(), room()), room({ shape: 'wide' }))).toBe('unsaved');
});

it('knows a saved draft that visitors do not see yet', () => {
  const draft = room({ entranceSlots: ['b', 'a', null] });
  expect(roomState(stored(room(), draft), draft)).toBe('draft');
});

it('knows when visitors see exactly this room', () => {
  expect(roomState(stored(room(), room()), room())).toBe('live');
  expect(roomState(stored(room(), null), room())).toBe('live');
});

it('compares with the starting room when nothing was ever saved', () => {
  expect(roomState(stored(null, null), room({ entranceSlots: undefined }))).toBe('live');
  expect(roomState(stored(null, null), room({ shape: 'wide' }))).toBe('unsaved');
});
