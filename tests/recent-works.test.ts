import { expect, it } from 'vitest';
import type { Artwork } from '@amal/shared';
import { recentWorks } from '../apps/web/src/lib/recent-works';

const work = (slug: string, order: number, addedAt?: string) => ({ slug, order, addedAt }) as Artwork;

it('puts the newest works first and keeps at most five', () => {
  const works = [
    work('first', 0, '2026-10-01T00:00:00.000Z'),
    work('newest', 1, '2026-12-01T00:00:00.000Z'),
    work('middle', 2, '2026-11-01T00:00:00.000Z'),
  ];
  expect(recentWorks(works).map((w) => w.slug)).toEqual(['newest', 'middle', 'first']);
  const many = Array.from({ length: 8 }, (_, i) => work(`w${i}`, i, `2026-11-0${i + 1}T00:00:00.000Z`));
  expect(recentWorks(many).map((w) => w.slug)).toEqual(['w7', 'w6', 'w5', 'w4', 'w3']);
});

it('falls back to the last placed works when dates are missing, and leaves the list as it was', () => {
  const works = [work('a', 0), work('b', 2), work('c', 1)];
  expect(recentWorks(works).map((w) => w.slug)).toEqual(['b', 'c', 'a']);
  expect(works.map((w) => w.slug)).toEqual(['a', 'b', 'c']);
});
