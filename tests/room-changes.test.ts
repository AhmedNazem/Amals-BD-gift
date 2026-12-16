import { describe, expect, it } from 'vitest';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { roomChanges } from '../apps/web/src/components/admin/room-changes';
import { initialLayout } from '../apps/web/src/lib/room-layout';

const works = ['a', 'b', 'c', 'd'].map((id, order) =>
  ({ id, order, status: 'PUBLISHED', image: { thumbnail: `/t/${id}` } }) as unknown as AdminArtwork);
const room = (patch: Partial<RoomLayout>): RoomLayout => ({ ...initialLayout, shape: 'crescent', ...patch });

describe('what publishing changes for visitors', () => {
  it('lists each wall position that changes, with what it held and what it will hold', () => {
    const live = room({ entranceSlots: ['a', 'b', 'c', null, null] });
    const next = room({ entranceSlots: ['a', 'd', null, null, null] });
    expect(roomChanges(live, next, works)).toEqual([
      { kind: 'wall', position: 1, from: 'b', to: 'd' },
      { kind: 'wall', position: 2, from: 'c', to: null },
    ]);
  });
  it('notices a swap as two changes', () => {
    const changes = roomChanges(room({ entranceSlots: ['a', 'b', null, null, null] }), room({ entranceSlots: ['b', 'a', null, null, null] }), works);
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
  it('lists only the added painting when a room of three gains a fourth', () => {
    const next = room({ entranceSlots: ['a', 'd', 'b', null, 'c'] });
    expect(roomChanges(room({ entranceSlots: ['a', 'b', 'c'] }), next, works)).toEqual([{ kind: 'wall', position: 1, from: null, to: 'd' }]);
  });
  it('does not report paintings as moved when only the floor plan changes', () => {
    const slots = { entranceSlots: ['a', 'b', 'c'] };
    expect(roomChanges(room(slots), room({ ...slots, shape: 'wide' }), works)).toEqual([{ kind: 'shape', from: 'crescent', to: 'wide' }]);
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
