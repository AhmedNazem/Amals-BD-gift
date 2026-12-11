import { describe, expect, it } from 'vitest';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { roomChanges } from '../apps/web/src/components/admin/room-changes';
import { initialLayout } from '../apps/web/src/lib/room-layout';

const works = ['a', 'b', 'c', 'd'].map((id, order) =>
  ({ id, order, status: 'PUBLISHED', image: { thumbnail: `/t/${id}` } }) as unknown as AdminArtwork);
const room = (patch: Partial<RoomLayout>): RoomLayout => ({ ...initialLayout, shape: 'crescent', ...patch });

describe('what publishing changes for visitors', () => {
  it('lists each wall position that changes, with what it held and what it will hold', () => {
    const live = room({ entranceSlots: ['a', 'b', 'c'] });
    const next = room({ entranceSlots: ['a', 'd', null] });
    expect(roomChanges(live, next, works)).toEqual([
      { kind: 'wall', position: 1, from: 'b', to: 'd' },
      { kind: 'wall', position: 2, from: 'c', to: null },
    ]);
  });
  it('notices a swap as two changes', () => {
    const changes = roomChanges(room({ entranceSlots: ['a', 'b', null] }), room({ entranceSlots: ['b', 'a', null] }), works);
    expect(changes).toEqual([
      { kind: 'wall', position: 0, from: 'a', to: 'b' },
      { kind: 'wall', position: 1, from: 'b', to: 'a' },
    ]);
  });
  it('compares against the paintings visitors see today when the live room never chose its own', () => {
    const live = room({ entranceSlots: undefined, featured: null });
    const shown = roomChanges(live, room({ entranceSlots: [null, null, null] }), works);
    expect(shown.every((change) => change.kind === 'wall' && change.to === null && change.from !== null)).toBe(true);
    expect(shown.length).toBeGreaterThan(0);
  });
  it('names a new floor plan first', () => {
    const changes = roomChanges(room({ entranceSlots: ['a', null, null] }), room({ shape: 'wide', entranceSlots: ['a', null, null] }), works);
    expect(changes[0]).toEqual({ kind: 'shape', from: 'crescent', to: 'wide' });
  });
  it('mentions the cabinet and rose only in the ateliers, where they stand', () => {
    const base = { shape: 'wide' as const, entranceSlots: [null, null, null] };
    expect(roomChanges(room(base), room({ ...base, cabinetX: 1, roseScale: 0.3 }), works))
      .toEqual([{ kind: 'cabinet' }, { kind: 'rose' }]);
    const crescent = { entranceSlots: [null, null, null] };
    expect(roomChanges(room(crescent), room({ ...crescent, cabinetX: 1 }), works)).toEqual([]);
  });
  it('treats a room never published as the starting room', () => {
    expect(roomChanges(null, initialLayout, works)).toEqual([]);
  });
});
