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

describe('the exhibition default', () => {
  it('fills in for a painting without its own style', async () => {
    const { inheritRevealStyle } = await import('@amal/shared/reveal-style');
    expect(inheritRevealStyle(null, { softness: 0.4 })).toEqual({ softness: 0.4 });
    expect(inheritRevealStyle(undefined, null)).toBeNull();
    expect(inheritRevealStyle({ direction: 'in' }, { softness: 0.4 })).toEqual({ direction: 'in' });
  });

  it('saves nothing for a painting that matches the default, and keeps a plain look that differs from it', async () => {
    const { ownRevealStyle } = await import('@amal/shared/reveal-style');
    expect(ownRevealStyle({ softness: 0.4, spread: 0, direction: 'out' }, { softness: 0.4 })).toBeNull();
    expect(ownRevealStyle({ softness: 0, spread: 0, direction: 'out' }, null)).toBeNull();
    expect(ownRevealStyle({ softness: 0, spread: 0, direction: 'out' }, { softness: 0.4 })).toEqual({ softness: 0, spread: 0, direction: 'out', accent: 'own' });
    expect(ownRevealStyle({ softness: 0.2, spread: 0, direction: 'in' }, null)).toEqual({ softness: 0.2, direction: 'in' });
  });

  it('is accepted in the gallery settings', async () => {
    const { settingsSchema } = await import('../apps/api/src/gallery-input');
    const base = { title: 'A room', titleAr: '', statement: '', statementAr: '', email: '', whatsapp: '', instagram: '', revision: 1 };
    expect(settingsSchema.parse(base).revealStyle).toBeUndefined();
    expect(settingsSchema.parse({ ...base, revealStyle: { spread: 0.3 } }).revealStyle).toEqual({ spread: 0.3 });
    expect(settingsSchema.safeParse({ ...base, revealStyle: { spread: 3 } }).success).toBe(false);
  });
});

describe('gallery data', () => {
  it('gives each painting without a style the exhibition\'s', async () => {
    const { withExhibitionDefaults } = await import('../apps/web/src/lib/exhibition-defaults');
    const data = { settings: { revealStyle: { softness: 0.5 } }, artworks: [{ id: 'a' }, { id: 'b', revealStyle: { direction: 'in' } }], total: 2 } as never;
    const out = withExhibitionDefaults(data) as unknown as { artworks: { revealStyle: unknown }[] };
    expect(out.artworks.map((art) => art.revealStyle)).toEqual([{ softness: 0.5 }, { direction: 'in' }]);
    const plain = { settings: {}, artworks: [{ id: 'a' }], total: 1 } as never;
    expect(withExhibitionDefaults(plain)).toBe(plain);
  });
});

describe('the accent', () => {
  it('keeps each effect\'s own colour by default and offers a short palette', async () => {
    const { revealAccents, revealAccentColor, isRevealStyle, ownRevealStyle } = await import('@amal/shared/reveal-style');
    expect(Object.keys(revealAccents)).toEqual(['rose', 'ink', 'gold', 'sage', 'sky']);
    expect(revealAccentColor(null)).toBeNull();
    expect(revealAccentColor({ accent: 'gold' })).toBe(revealAccents.gold);
    expect(isRevealStyle({ accent: 'sky' })).toBe(true);
    expect(isRevealStyle({ accent: 'neon' })).toBe(false);
    expect(ownRevealStyle({ accent: 'rose' }, null)).toEqual({ accent: 'rose' });
    expect(ownRevealStyle({ accent: 'own' }, { accent: 'rose' })).toEqual({ softness: 0, spread: 0, direction: 'out', accent: 'own' });
  });

  it('colours the impact in the visitor reveal and is validated by the API', async () => {
    const { revealPresentation } = await import('../apps/web/src/components/gallery/reveal-presentation');
    const art = { motif: 'rose', revealPreset: 'ink-drop', revealVersion: 1, image: { width: 800, height: 1000, detail: '/a.webp' } };
    expect(revealPresentation({ ...art, revealStyle: { accent: 'ink' } } as never).accent).toBe('#3f3742');
    expect(revealPresentation(art as never).accent).toBeNull();
    expect(fields.safeParse({ ...draft, revealStyle: { accent: 'neon' } }).success).toBe(false);
    expect(fields.parse({ ...draft, revealStyle: { accent: 'sage' } }).revealStyle).toEqual({ accent: 'sage' });
  });
});
