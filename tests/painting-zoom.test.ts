import { describe, expect, it } from 'vitest';
import { clampView, fitted, maxScale, zoomAt } from '../apps/web/src/lib/painting-zoom';

const bounds = { picture: { width: 600, height: 800 }, stage: { width: 1000, height: 800 }, max: 4 };

describe('painting zoom', () => {
  it('never shrinks below the fitted painting or grows past the limit', () => {
    expect(clampView({ scale: 0.4, x: 90, y: 90 }, bounds)).toEqual(fitted);
    expect(clampView({ scale: 9, x: 0, y: 0 }, bounds).scale).toBe(4);
  });

  it('stops dragging at the edge of the painting', () => {
    expect(clampView({ scale: 2, x: 5000, y: -5000 }, bounds)).toEqual({ scale: 2, x: 100, y: -400 });
  });

  it('keeps a painting centred along a side that still fits', () => {
    expect(clampView({ scale: 1.5, x: 300, y: 0 }, bounds).x).toBe(0);
  });

  it('keeps the spot under the pointer in place while zooming', () => {
    const view = zoomAt(fitted, 3, { x: 100, y: 50 }, bounds);
    expect(view).toEqual({ scale: 3, x: -200, y: -100 });
    // The spot at (100, 50) before zooming is still drawn at (100, 50) after it.
    expect({ x: 100 * view.scale + view.x, y: 50 * view.scale + view.y }).toEqual({ x: 100, y: 50 });
  });

  it('returns to the fitted painting when zoomed all the way out', () => {
    expect(zoomAt({ scale: 3, x: -200, y: -100 }, 0.5, { x: 300, y: 300 }, bounds)).toEqual(fitted);
  });

  it('lets a large photo go twice past its own pixels, within a sensible range', () => {
    expect(maxScale(2400, 600, 1)).toBe(6);
    expect(maxScale(2400, 600, 2)).toBe(4);
    expect(maxScale(1024, 600, 2)).toBe(3);
  });
});
