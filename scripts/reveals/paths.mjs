import { clamp } from './noise.mjs';

// A path carries ink forward while it soaks sideways into the surrounding paper.
export function channel(points, aspect, spread = 2, advance = .4) {
  const segments = points.slice(1).map((b, i) => {
    const a = points[i], dx = (b[0] - a[0]) * aspect, dy = b[1] - a[1];
    return { a, dx, dy, length2: dx * dx + dy * dy, at: a[2] ?? i / (points.length - 1),
      to: b[2] ?? (i + 1) / (points.length - 1) };
  });
  return (x, y) => {
    let earliest = Infinity;
    for (const s of segments) {
      const px = (x - s.a[0]) * aspect, py = y - s.a[1];
      const t = clamp((px * s.dx + py * s.dy) / (s.length2 || 1));
      const distance = Math.hypot(px - t * s.dx, py - t * s.dy);
      earliest = Math.min(earliest, distance * spread + (s.at + t * (s.to - s.at)) * advance);
    }
    return earliest;
  };
}
export function curvePath(sample, count = 30) {
  return Array.from({ length: count + 1 }, (_, i) => [...sample(i / count), i / count]);
}
export function ellipsePath(cx, cy, rx, ry, start = -Math.PI / 2, sweep = Math.PI * 2) {
  return curvePath(t => [cx + Math.cos(start + t * sweep) * rx, cy + Math.sin(start + t * sweep) * ry]);
}
