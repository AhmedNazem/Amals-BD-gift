import { expect, it } from 'vitest';
import { revealDuration, revealTiming } from '@amal/shared/reveal';
import { fields } from '../apps/api/src/gallery-input';
import { publicArtwork } from '../apps/api/src/policy';

const draft = { title: 'Ginkgo', alt: 'Leaves in graphite', price: '125', currency: 'USD' };

it('keeps legacy drafts and snapshots at the original duration', () => {
  expect(fields.parse(draft).revealDuration).toBe(revealTiming.default);
  expect(revealDuration()).toBe(3.4);
  expect(revealDuration(Number.NaN)).toBe(3.4);
});

it.each([1.9, 8.1, NaN, Infinity, '5', null])('rejects invalid reveal duration %s', value => {
  expect(fields.safeParse({ ...draft, revealDuration: value }).success).toBe(false);
});

it.each(['rose', 'leaf', 'music'])('accepts the %s preset and supported duration limits', motif => {
  for (const revealDuration of [2, 3.4, 8]) {
    expect(fields.parse({ ...draft, motif, revealDuration })).toMatchObject({ motif, revealDuration });
  }
});

it('rejects unknown presets and exposes only the published reveal settings', () => {
  expect(fields.safeParse({ ...draft, motif: 'unknown' }).success).toBe(false);
  const published = { motif: 'rose', revealDuration: 3.4 };
  expect(publicArtwork({ status: 'PUBLISHED', published, order: 0, motif: 'leaf', revealDuration: 8 }))
    .toMatchObject(published);
  expect(publicArtwork({ status: 'DRAFT', published, order: 0 })).toBeNull();
});
