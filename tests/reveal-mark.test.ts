import { describe, it, expect } from 'vitest';
import { revealVersion } from '@amal/shared/reveal-presets';
import { revealMark } from '../apps/web/src/components/gallery/reveal-presentation';

describe('only an effect with a mark has something for the accent to colour', () => {
  it('finds the mark of Ink Drop, Petal Fall and Lantern Glow', () => {
    for (const id of ['ink-drop', 'petal-fall', 'lantern-glow'] as const)
      expect(revealMark({ revealPreset: id, revealVersion })).toBe(true);
  });
  it('finds none on the other effects', () => {
    expect(revealMark({ revealPreset: 'rose-unfurl', revealVersion })).toBe(false);
    expect(revealMark({ revealPreset: 'paper-develop', revealVersion })).toBe(false);
  });
  it('keeps the drop of the classic reveal, used when no effect is chosen', () => {
    expect(revealMark({ revealPreset: null, revealVersion })).toBe(true);
  });
});
