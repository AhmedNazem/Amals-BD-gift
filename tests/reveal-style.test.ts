import { describe, expect, it } from 'vitest';
import { fields } from '../apps/api/src/gallery-input';
import { isRevealStyle, revealStyleDefaults, revealSweep } from '@amal/shared/reveal-style';
import { revealCurve } from '@amal/shared/reveal-curves';

const draft = { title: 'Study', alt: 'A painting', price: '10', currency: 'USD' };
const curve = revealCurve('pool');
const intercepts = (values: string) => values.split(';').map(Number);

describe('revealSweep', () => {
  it('leaves a painting without a style exactly as it reveals today', () => {
    for (const style of [undefined, null, {}, revealStyleDefaults]) {
      expect(revealSweep(curve, style)).toEqual({ ...curve, slope: 14, matrix: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0', inward: false });
    }
  });

  it('softens the edge by widening the band, and still ends fully revealed', () => {
    const soft = revealSweep(curve, { softness: 1 });
    expect(soft.slope).toBeLessThan(5);
    const last = intercepts(soft.values).at(-1)!;
    expect(soft.slope * 0 + last).toBeGreaterThanOrEqual(1); // the darkest point of the map is fully shown at the end
    expect(intercepts(soft.values)[0]).toBeCloseTo(-soft.slope); // nothing shows at the start
  });

  it('spreads wider sooner without changing the start or the end', () => {
    const plain = intercepts(curve.values), wide = intercepts(revealSweep(curve, { spread: 1 }).values);
    expect(wide[0]).toBeCloseTo(plain[0]);
    expect(wide.at(-1)!).toBeCloseTo(plain.at(-1)!, 3);
    expect(wide[16]).toBeGreaterThan(plain[16] + 2);
  });

  it('turns the reveal inward by inverting the map', () => {
    const inward = revealSweep(curve, { direction: 'in' });
    expect(inward.matrix).toBe('0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1 0 0 0 1');
    expect(inward.inward).toBe(true);
  });
});

describe('a saved reveal style', () => {
  it('accepts only known keys within bounds', () => {
    expect(isRevealStyle({ softness: 0.4, spread: 0, direction: 'in' })).toBe(true);
    for (const bad of [{ softness: 2 }, { spread: -0.1 }, { direction: 'up' }, { other: 1 }, [], 'soft', { softness: '0.4' }]) {
      expect(isRevealStyle(bad)).toBe(false);
      expect(fields.safeParse({ ...draft, revealStyle: bad }).success).toBe(false);
    }
  });

  it('is kept when omitted and cleared with null', () => {
    expect(fields.parse(draft).revealStyle).toBeUndefined();
    expect(fields.parse({ ...draft, revealStyle: null }).revealStyle).toBeNull();
    expect(fields.parse({ ...draft, revealStyle: { softness: 0.5 } }).revealStyle).toEqual({ softness: 0.5 });
  });
});

describe('the visitor reveal', () => {
  const art = (extra: object) => ({ motif: 'rose', revealPreset: 'ink-drop', revealVersion: 1,
    image: { width: 800, height: 1000, detail: '/a.webp' }, ...extra }) as never;

  it('draws an unstyled painting with the effect\'s own sweep and impact', async () => {
    const { revealPresentation } = await import('../apps/web/src/components/gallery/reveal-presentation');
    const plain = revealPresentation(art({}));
    expect(plain).toMatchObject({ slope: 14, impact: 'drop', values: revealCurve('pool').values });
  });

  it('applies the style, and an inward reveal drops the impact at the centre', async () => {
    const { revealPresentation, revealPreviewKey } = await import('../apps/web/src/components/gallery/reveal-presentation');
    const inward = revealPresentation(art({ revealStyle: { direction: 'in', softness: 0.5 } }));
    expect(inward).toMatchObject({ impact: 'none', inward: true });
    expect(inward.slope).toBeLessThan(14);
    expect(revealPreviewKey(art({ revealStyle: { spread: 0.5 } }))).not.toBe(revealPreviewKey(art({})));
  });
});
