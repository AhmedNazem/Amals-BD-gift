import type { Room } from './journey';
export const galleryFrameSpacing = 4.1;
export const menuOffset = 4.2;
/** How the court's niche texture repeats across a wall of this width so a niche is centred on the wall. */
export function courtNiches(width: number) {
  const repeat = width / galleryFrameSpacing;
  return { repeat, offset: 0.5 - repeat / 2 };
}
export function wallEnd(total: number) {
  return Math.max(0, (total - 1) * galleryFrameSpacing);
}
export function isFloorReachable(room: Room, x: number, z: number, count: number) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  return room === 'home'
    ? Math.abs(x) < 4.5 && z > -6.4 - homeExtension(count) && z < 5.4
    : x >= -2.8 && x <= wallEnd(count) + menuOffset && z > -0.4 && z < 3;
}
export function travelSpeed(x: number, z: number, nextX: number, nextZ: number, dt: number) {
  return dt > 0 ? Math.hypot(nextX - x, nextZ - z) / dt : 0;
}
export function homeExtension(count: number) {
  return Math.max(0, Math.ceil(count / 2) - 2) * 4.8;
}
export function walkingSpeed(room: Room, gathered = false) {
  return (room === 'home' ? 1.37 : 1.72) * (gathered ? 1.23 : 1);
}
export function gaitIntensity(room: Room, speed: number) {
  return Math.min(1, Math.max(0, speed / walkingSpeed(room)));
}
export function strideLength(room: Room, speed: number) {
  const fullStep = room === 'home' ? .495 : .56;
  return fullStep * (.87 + .13 * gaitIntensity(room, speed));
}
