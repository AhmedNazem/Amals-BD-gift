import { describe, expect, it } from 'vitest';
import { cardFileName, fitInside, inkDrop, qrArt, shareLink } from '../apps/web/src/lib/share-card';

describe('share link', () => {
  it('points at the painting on the public site, in the sharer’s language', () => {
    expect(shareLink('https://amal.art/en/catalog', 'https://amal-abc123.vercel.app', 'ar', 'a-rose'))
      .toBe('https://amal.art/ar/gallery/a-rose');
  });

  it('falls back to the address being browsed when the page names no public one', () => {
    expect(shareLink(null, 'http://127.0.0.1:3000', 'en', 'a-rose')).toBe('http://127.0.0.1:3000/en/gallery/a-rose');
  });
});

describe('the code on the card', () => {
  const art = qrArt('https://amal-atelier-gallery.vercel.app/en/gallery/the-way-leaves-listen');
  const middle = art.size / 2;

  it('has the three corner eyes a camera looks for', () => {
    expect(art.eyes).toEqual([[0, 0], [art.size - 7, 0], [0, art.size - 7]]);
  });

  it('draws no dots over the eyes', () => {
    const inEye = art.dots.filter(({ x, y }) =>
      art.eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7));
    expect(inEye).toEqual([]);
  });

  it('joins a dot only to a neighbouring dot, so that the ink flows without adding squares', () => {
    const at = new Set(art.dots.map(({ x, y }) => `${x},${y}`));
    for (const { x, y, right, down } of art.dots) {
      expect(right).toBe(at.has(`${x + 1},${y}`));
      expect(down).toBe(at.has(`${x},${y + 1}`));
    }
    expect(inkDrop({ x: 2, y: 3, right: false, down: false })).not.toContain('h1');
    expect(inkDrop({ x: 2, y: 3, right: true, down: true }).match(/h1v1h-1z/g)).toHaveLength(2);
  });

  it('leaves room for the monogram, small enough to stay readable', () => {
    const { x, size } = art.logo;
    expect(x + size / 2).toBeCloseTo(middle);
    expect(size ** 2 / art.size ** 2).toBeLessThan(0.1);
    expect(art.dots.filter((dot) => dot.x >= x && dot.x < x + size && dot.y >= x && dot.y < x + size)).toEqual([]);
  });
});

describe('card image', () => {
  it('fits a painting inside its mount without stretching it', () => {
    expect(fitInside({ width: 1536, height: 1024 }, 900, 800)).toEqual({ width: 900, height: 600 });
    expect(fitInside({ width: 1024, height: 1536 }, 900, 800)).toEqual({ width: 533, height: 800 });
  });

  it('names the saved file after the painting', () => {
    expect(cardFileName('a-rose-in-the-quiet')).toBe('amal-a-rose-in-the-quiet.jpg');
  });
});
