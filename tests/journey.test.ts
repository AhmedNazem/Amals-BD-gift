import { it, expect } from 'vitest';
import {
  initialJourney,
  focusWork,
  returnFromWork,
  changeRoom,
  moveCharacter,
} from '../apps/web/src/lib/journey';
import { wallEnd, isFloorReachable, travelSpeed } from '../apps/web/src/lib/scene-motion';
it('extends the wall beyond twelve paintings and rejects floor targets outside the walkable wall', () => {
  expect(wallEnd(14)).toBeCloseTo(53.3);
  expect(isFloorReachable('home', 0, -20, 14)).toBe(true);
  expect(isFloorReachable('gallery', 50, 1, 2)).toBe(false);
  expect(isFloorReachable('gallery', 5.1, 1, 2)).toBe(true);
  expect(isFloorReachable('home', 7, 0, 3)).toBe(false);
});
it('drives walk animation from travelled distance, including a blocked character', () => {
  expect(travelSpeed(1, 1, 1, 1, 0.016)).toBe(0);
  expect(travelSpeed(0, 0, 0.27, 0, 0.1)).toBeCloseTo(2.7);
  expect(travelSpeed(0, 0, 1, 1, 0)).toBe(0);
});
it('restores the precise room and character pose after focus and ignores stale room changes', () => {
  let journey = changeRoom(initialJourney(), 'gallery');
  journey = moveCharacter(journey, 5.1, 0.7);
  const saved = structuredClone(journey);
  journey = focusWork(journey, 'rose', 'painting-rose');
  expect(journey.selected).toBe('rose');
  expect(changeRoom(journey, 'home')).toEqual(journey);
  journey = returnFromWork(journey);
  expect(journey.room).toBe(saved.room);
  expect(journey.pose).toEqual(saved.pose);
  expect(journey.restoreFocus).toBe('painting-rose');
});
it('clamps the character to reachable ground', () => {
  expect(moveCharacter(initialJourney(), 999, -999).pose).toEqual({ x: 4.6, z: -6.4 });
});
