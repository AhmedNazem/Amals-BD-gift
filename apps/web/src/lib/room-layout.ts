import type { RoomLayout } from '@amal/shared';
import type { Pose } from './journey';

export const initialLayout: RoomLayout = {
  shape: 'crescent',
  cabinetX: -3.1,
  cabinetZ: -3.5,
  turned: false,
  roseScale: 0.23,
  featured: null,
};
export function cabinetSize(plan: RoomLayout) {
  return plan.turned ? { x: 0.92, z: 2.45 } : { x: 2.45, z: 0.92 };
}
export function cabinetBounds(plan: RoomLayout, width: number) {
  const size = cabinetSize(plan);
  return {
    left: (plan.cabinetX - size.x / 2) * width - 0.18,
    right: (plan.cabinetX + size.x / 2) * width + 0.18,
    back: plan.cabinetZ - size.z / 2 - 0.18,
    front: plan.cabinetZ + size.z / 2 + 0.18,
  };
}
type Bounds = ReturnType<typeof cabinetBounds>;
export function inside(p: Pose, b: Bounds) {
  return p.x > b.left && p.x < b.right && p.z > b.back && p.z < b.front;
}
// A slab intersection test gives tap navigation and direct walking the same footprint.
function crosses(a: Pose, c: Pose, b: Bounds) {
  let lo = 0,
    hi = 1;
  for (const [start, delta, min, max] of [
    [a.x, c.x - a.x, b.left, b.right],
    [a.z, c.z - a.z, b.back, b.front],
  ]) {
    if (Math.abs(delta) < 0.00001) {
      if (start <= min || start >= max) return false;
      continue;
    }
    const p = (min - start) / delta,
      q = (max - start) / delta;
    lo = Math.max(lo, Math.min(p, q));
    hi = Math.min(hi, Math.max(p, q));
  }
  return lo < hi;
}
export function routeAround(start: Pose, end: Pose, b: Bounds, limit: number) {
  if (inside(end, b)) return [];
  if (!crosses(start, end, b)) return [end];
  const corners = [b.left - 0.035, b.right + 0.035]
    .flatMap((x) => [b.back - 0.035, b.front + 0.035].map((z) => ({ x, z })))
    .filter((p) => Math.abs(p.x) <= limit);
  const routes = corners.flatMap((a) => [
    [a, end],
    ...corners.filter((c) => c !== a).map((c) => [a, c, end]),
  ]);
  const length = (path: Pose[]) =>
    path.reduce(
      (n, p, i) => n + Math.hypot(p.x - (path[i - 1] ?? start).x, p.z - (path[i - 1] ?? start).z),
      0,
    );
  return (
    routes
      .filter((path) => path.every((p, i) => !crosses(path[i - 1] ?? start, p, b)))
      .sort((a, c) => length(a) - length(c))[0] ?? []
  );
}
