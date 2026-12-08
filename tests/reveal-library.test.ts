import { expect, it } from 'vitest';
import { getRevealPreset, revealMap, revealPresets, revealPresetIds, revealVariant } from '@amal/shared/reveal-presets';
import { revealCurve, revealReach } from '@amal/shared/reveal-curves';
import { fields } from '../apps/api/src/gallery-input';
import { publicArtwork } from '../apps/api/src/policy';

const draft = { title: 'Study', alt: 'A test painting', price: '10', currency: 'USD' };

it('provides 24 stable distinct identifiers and paths', () => {
  expect(revealPresets).toHaveLength(24);
  expect(new Set(revealPresetIds).size).toBe(24);
  expect(revealVariant(.66)).toBe('portrait');
  expect(revealVariant(1)).toBe('square');
  expect(revealVariant(1.5)).toBe('landscape');
});

it.each(revealPresetIds)('accepts and resolves the %s preset', revealPreset => {
  expect(fields.parse({ ...draft, revealPreset, revealVersion: 1 })).toMatchObject({ revealPreset, revealVersion: 1 });
  expect(revealMap(revealPreset, 1)).toBe(`/reveals/presets/v1/${revealPreset}-square.png`);
  const preset = getRevealPreset(revealPreset)!;
  const curve = revealCurve(preset.curve);
  expect(curve.values.split(';')).toHaveLength(curve.keyTimes.split(';').length);
  let previous = 0;
  for (let index = 0; index <= 100; index++) {
    const value = revealReach(preset.curve, index / 100);
    expect(value).toBeGreaterThanOrEqual(previous); previous = value;
  }
  expect(previous).toBeGreaterThan(1);
});

it('keeps legacy omission, explicit classic reset and unknown version behavior distinct', () => {
  expect(fields.parse(draft).revealPreset).toBeUndefined();
  expect(fields.parse({ ...draft, revealPreset: null }).revealPreset).toBeNull();
  expect(fields.safeParse({ ...draft, revealPreset: 'untrusted' }).success).toBe(false);
  expect(fields.safeParse({ ...draft, revealPreset: 'ink-drop', revealVersion: 99 }).success).toBe(false);
  expect(getRevealPreset('ink-drop', 99)).toBeUndefined();
});

it('continues exposing the published settings while a different reveal remains a draft', () => {
  const published = { revealPreset: 'ink-drop', revealVersion: 1 };
  expect(publicArtwork({ status: 'PUBLISHED', order: 0, published, revealPreset: 'tidal-wash' })).toMatchObject(published);
});
