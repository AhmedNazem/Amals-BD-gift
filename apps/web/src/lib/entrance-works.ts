import type { RoomLayout } from '@amal/shared';

/**
 * The hall's five wall positions. Up to three paintings, or a room arranged when the hall held three, take the first,
 * middle and last, where those three have always hung; the two between stay open.
 */
export function hallPositions<T>(hung: (T | null)[]): (T | null)[] {
  const spread = hung.length <= 3 ? [hung[0], null, hung[1], null, hung[2]] : hung;
  return [0, 1, 2, 3, 4].map((i) => spread[i] ?? null);
}

export function entranceWorks<T extends { id: string }>(works: T[], layout?: RoomLayout | null): (T | null)[] {
  if (layout?.entranceSlots) {
    const byId = new Map(works.map(work => [work.id, work]));
    return layout.entranceSlots.map(id => id ? byId.get(id) ?? null : null);
  }
  const first = works.find(work => work.id === layout?.featured);
  return first ? [first, ...works.filter(work => work !== first)] : works;
}
