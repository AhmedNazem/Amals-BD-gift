import { expect, it } from 'vitest';
import { entranceSlotsSchema } from '../apps/api/src/entrance-slots-input';

const id = (n: number) => `8b810e7d-f15e-4cc9-ab98-906dbcdfe99${n}`;
const ok = (value: unknown) => entranceSlotsSchema.safeParse(value).success;

it('accepts five wall positions, and the three of a studio opened before the change', () => {
  expect(ok([id(1), null, id(2), null, id(3)])).toBe(true);
  expect(ok([null, null, null, null, null])).toBe(true);
  expect(ok([id(1), null, id(2)])).toBe(true);
});
it('refuses any other count, a repeated painting, and anything that is not a painting id', () => {
  for (const count of [0, 1, 2, 4, 6]) expect(ok(Array(count).fill(null))).toBe(false);
  expect(ok([id(1), id(1), null, null, null])).toBe(false);
  expect(ok(['rose', null, null, null, null])).toBe(false);
});
