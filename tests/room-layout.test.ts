import { it, expect } from 'vitest';
import { cabinetBounds, inside, initialLayout, routeAround } from '../apps/web/src/lib/room-layout';
for (const width of [1, 0.46])
  for (const turned of [true, false]) {
    it(`routes around the cabinet at room width ${width}, rotated ${turned}`, () => {
      const b = cabinetBounds({ ...initialLayout, turned }, width);
      const start = { x: initialLayout.cabinetX * width, z: 0 },
        end = { x: start.x, z: -6 };
      const path = routeAround(start, end, b, 4.5 * width);
      expect(path.at(-1)).toEqual(end);
      expect(path.length).toBeGreaterThan(1);
      for (const [i, p] of path.entries()) {
        const prev = path[i - 1] ?? start;
        for (let n = 0; n <= 100; n++)
          expect(
            inside({ x: prev.x + ((p.x - prev.x) * n) / 100, z: prev.z + ((p.z - prev.z) * n) / 100 }, b),
          ).toBe(false);
      }
      expect(routeAround(start, { x: start.x, z: initialLayout.cabinetZ }, b, 4.5 * width)).toEqual([]);
    });
  }
