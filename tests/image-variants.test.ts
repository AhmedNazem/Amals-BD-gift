import { describe, it, expect } from 'vitest';
import { imageVariants, mediaCache } from '../apps/api/src/image-variants';

describe('how long copies of a painting may be kept', () => {
  it('keeps published images for ten minutes at most, so a painting taken down is gone everywhere soon after', () => {
    const headers = mediaCache(false);
    expect(headers['Cache-Control']).toBe('public, max-age=600');
    expect(headers['CDN-Cache-Control']).toBe('public, max-age=600');
  });
  it('never lets anything keep the studio’s private images', () => {
    const headers = mediaCache(true);
    expect(headers['Cache-Control']).toBe('private, no-store');
    expect(headers).not.toHaveProperty('CDN-Cache-Control');
  });
});

describe('the copies made of each uploaded painting', () => {
  const size = Object.fromEntries(imageVariants.map(({ name, size }) => [name, size]));
  it('keeps the largest public copy at 1800 px, too small for a full-size print', () => {
    expect(size.detail).toBe(1800);
    expect(Math.max(...imageVariants.map((v) => v.size))).toBe(1800);
  });
  it('grows from thumbnail to wall texture to the close look', () => {
    expect(size.thumbnail).toBeLessThan(size.texture);
    expect(size.texture).toBeLessThan(size.detail);
  });
  it('makes exactly the three copies the site asks for', () => {
    expect(imageVariants.map((v) => v.name)).toEqual(['thumbnail', 'texture', 'detail']);
  });
});
