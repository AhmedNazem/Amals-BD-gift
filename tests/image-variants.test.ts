import { describe, it, expect } from 'vitest';
import { imageVariants } from '../apps/api/src/image-variants';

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
