import type { Pose } from './journey';

// An annular sector: along the arc is forward; increasing radius approaches the art.
export const center = { x: 6.2, z: 4.1 },
  radius = 6.2,
  inner = 4.05,
  outer = 8.55;
export const exitAngle = 1.57,
  arcStart = -1.5;
// Five paintings, evenly spaced from the entrance to the doorway.
export const stations = [0.15, 0.4475, 0.745, 1.0425, 1.34];
export function polar(p: Pose) {
  return { a: Math.atan2(center.z - p.z, center.x - p.x), r: Math.hypot(center.x - p.x, center.z - p.z) };
}
export function atArc(a: number, r = radius): Pose {
  return { x: center.x - r * Math.cos(a), z: center.z - r * Math.sin(a) };
}
export function walkArc(a: number, r: number) {
  return atArc(Math.max(-0.12, Math.min(exitAngle, a)), Math.max(inner + 0.32, Math.min(outer - 0.4, r)));
}
export function floorPoint(p: Pose) {
  const { a, r } = polar(p);
  return a >= -0.16 && a <= exitAngle + 0.06 && r >= inner && r <= outer ? walkArc(a, r) : null;
}

export const passageLength = 3.1;
export const passageEnd = exitAngle + passageLength / radius;
const tangent = { x: Math.sin(exitAngle), z: -Math.cos(exitAngle) };
const mouth = atArc(exitAngle);

// Continue the curved walkway along its tangent through the stone portal.
export function pathFrame(a: number, r: number) {
  if (a <= exitAngle) return atArc(a, r);
  const base = atArc(exitAngle, r);
  const depth = (a - exitAngle) * radius;
  return { x: base.x + tangent.x * depth, z: base.z + tangent.z * depth };
}
export function pathCoordinates(p: Pose) {
  const dx = p.x - mouth.x, dz = p.z - mouth.z;
  const depth = dx * tangent.x + dz * tangent.z;
  if (depth <= 0) return polar(p);
  return { a: exitAngle + depth / radius, r: radius - dx * Math.cos(exitAngle) - dz * Math.sin(exitAngle) };
}
export function walkPath(a: number, r: number) {
  if (a <= exitAngle) return walkArc(a, r);
  return pathFrame(Math.min(a, passageEnd), Math.max(inner + .32, Math.min(outer - .4, r)));
}
