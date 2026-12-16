import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { initialLayout } from '../../lib/room-layout';
import { slotsFor } from './entrance-slots';

export type RoomChange =
  | { kind: 'shape'; from: RoomLayout['shape']; to: RoomLayout['shape'] }
  | { kind: 'wall'; position: number; from: string | null; to: string | null }
  | { kind: 'cabinet' }
  | { kind: 'rose' };

/** What visitors will see change when this room replaces the live one: plan, then wall positions, then the atelier. */
export function roomChanges(live: RoomLayout | null, next: RoomLayout, works: AdminArtwork[]): RoomChange[] {
  const now = live ?? initialLayout;
  const changes: RoomChange[] = [];
  if (now.shape !== next.shape) changes.push({ kind: 'shape', from: now.shape, to: next.shape });
  // Both read on the next plan, so changing only the plan never looks like paintings moving.
  const before = slotsFor({ ...now, shape: next.shape }, works), after = slotsFor(next, works);
  after.forEach((to, position) => {
    const from = before[position] ?? null;
    if (from !== to) changes.push({ kind: 'wall', position, from, to });
  });
  if (next.shape !== 'crescent') {
    if (now.cabinetX !== next.cabinetX || now.cabinetZ !== next.cabinetZ || now.turned !== next.turned) changes.push({ kind: 'cabinet' });
    if (now.roseScale !== next.roseScale) changes.push({ kind: 'rose' });
  }
  return changes;
}
