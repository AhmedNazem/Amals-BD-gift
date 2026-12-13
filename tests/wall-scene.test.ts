import { describe, expect, it } from 'vitest';
import { figureHeight, wallScene } from '../apps/web/src/lib/wall-scene';

const size = (width: number, height: number, unit: 'cm' | 'in' = 'cm') => ({ width, height, depth: null, unit });

describe('wallScene', () => {
  it('hangs a painting with its centre at gallery height, beside a figure standing on the floor', () => {
    const scene = wallScene(size(60, 40));
    expect(scene.painting.y + scene.painting.height / 2).toBeCloseTo(scene.floor - 150);
    expect(scene.painting).toMatchObject({ width: 60, height: 40 });
    expect(scene.figure.y + scene.figure.height).toBe(scene.floor);
    expect(scene.figure.height).toBe(figureHeight);
  });

  it('draws inches at their true size', () => {
    expect(wallScene(size(10, 20, 'in')).painting).toMatchObject({ width: 25.4, height: 50.8 });
  });

  it('never lets the painting and the figure overlap', () => {
    for (const s of [size(30, 30), size(120, 90), size(240, 160)]) {
      const { painting, figure } = wallScene(s);
      expect(painting.x).toBeGreaterThanOrEqual(figure.x + figure.width + 30);
    }
  });

  it('keeps a very tall painting clear of the floor and the whole scene in view', () => {
    const scene = wallScene(size(100, 260));
    expect(scene.painting.y + scene.painting.height).toBeLessThanOrEqual(scene.floor - 20);
    expect(scene.painting.y).toBeGreaterThanOrEqual(20);
    expect(scene.painting.x + scene.painting.width).toBeLessThanOrEqual(scene.width - 30);
  });
  it('frames the wall closely, so a small painting is not lost on a wide empty wall', () => {
    const scene = wallScene(size(40, 80));
    expect(scene.width - (scene.painting.x + scene.painting.width)).toBe(30);
    expect(Math.min(scene.painting.y, scene.figure.y)).toBe(35);
    expect(scene.painting.x - (scene.figure.x + scene.figure.width)).toBe(45);
  });

  it('keeps room on the floor for the one-metre scale', () => {
    expect(wallScene(size(10, 10)).width).toBeGreaterThanOrEqual(180);
  });
});
