import { expect, it } from 'vitest';
import { stationOnPlan } from '../apps/web/src/components/admin/room-stations';
import { slotsFor } from '../apps/web/src/components/admin/entrance-slots';
import type { AdminArtwork, RoomLayout } from '@amal/shared';

it('places the three wall positions along the drawn crescent, entrance side first', () => {
  const points = [0, 1, 2].map(stationOnPlan);
  // Left to right, like walking in from the entrance towards the gallery.
  expect(points[0].x).toBeLessThan(points[1].x);
  expect(points[1].x).toBeLessThan(points[2].x);
  // The drawing's walls, read from its path: the outer arc runs from (18,145) to (262,145) with radius 126, the inner
  // from (69,145) to (211,145) with radius 76, so their centres sit below the base line.
  const outer = { y: 145 + Math.sqrt(126 ** 2 - 122 ** 2), r: 126 }, inner = { y: 145 + Math.sqrt(76 ** 2 - 71 ** 2), r: 76 };
  for (const p of points) {
    // Inside the band, clear of both walls, and above the base line.
    expect(Math.hypot(p.x - 140, p.y - outer.y)).toBeLessThan(outer.r - 8);
    expect(Math.hypot(p.x - 140, p.y - inner.y)).toBeGreaterThan(inner.r + 8);
    expect(p.y).toBeLessThan(140);
  }
  // The middle painting faces you near the top of the curve.
  expect(points[1].y).toBeLessThan(points[0].y);
  expect(points[1].y).toBeLessThan(points[2].y);
});

const work = (id: string, status: 'PUBLISHED' | 'DRAFT' = 'PUBLISHED', image = true) =>
  ({ id, status, order: 0, image: image ? { id: 'i' + id, width: 1, height: 1, thumbnail: '/t/' + id, texture: '', detail: '' } : null }) as unknown as AdminArtwork;
const layout = (patch: Partial<RoomLayout> = {}) =>
  ({ shape: 'crescent', cabinetX: 0, cabinetZ: 0, turned: false, roseScale: .2, featured: null, ...patch }) as RoomLayout;

it('uses the chosen wall positions when she has set them', () => {
  expect(slotsFor(layout({ entranceSlots: ['b', null, 'a'] }), [work('a'), work('b')])).toEqual(['b', null, 'a']);
});

it('fills the wall from published paintings with pictures when nothing is chosen yet', () => {
  const slots = slotsFor(layout(), [work('a'), work('d', 'DRAFT'), work('n', 'PUBLISHED', false), work('b')]);
  expect(slots).toHaveLength(3);
  expect(slots).not.toContain('d');
  expect(slots).not.toContain('n');
  expect(slots.filter(Boolean).sort()).toEqual(['a', 'b']);
});
