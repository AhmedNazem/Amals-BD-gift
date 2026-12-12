import { expect, it } from 'vitest';
import { courtNiches } from '../apps/web/src/lib/scene-motion';

// The court's wall texture is one niche between two pillars, repeated once per 4.1 m painting bay.
const at = (x: number, width: number) => {
  const { repeat, offset } = courtNiches(width);
  return (x / width + 0.5) * repeat + offset;
};

it('keeps a niche the width of a court bay', () => {
  expect(courtNiches(4.1).repeat).toBeCloseTo(1);
  expect(courtNiches(6.85).repeat).toBeCloseTo(6.85 / 4.1);
});

it('centres a niche on the middle of a wall of any width', () => {
  for (const width of [4.1, 6.85, 9]) expect(at(0, width) % 1).toBeCloseTo(0.5);
});

it('puts the pillars half a bay either side of the centre', () => {
  expect(at(2.05, 6.85) - at(0, 6.85)).toBeCloseTo(0.5);
  expect(at(0, 6.85) - at(-2.05, 6.85)).toBeCloseTo(0.5);
});
