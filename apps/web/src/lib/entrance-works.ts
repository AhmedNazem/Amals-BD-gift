import type { RoomLayout } from '@amal/shared';

export function entranceWorks<T extends { id: string }>(works: T[], layout?: RoomLayout | null): (T | null)[] {
  if (layout?.entranceSlots) {
    const byId = new Map(works.map(work => [work.id, work]));
    return layout.entranceSlots.map(id => id ? byId.get(id) ?? null : null);
  }
  const first = works.find(work => work.id === layout?.featured);
  return first ? [first, ...works.filter(work => work !== first)] : works;
}
