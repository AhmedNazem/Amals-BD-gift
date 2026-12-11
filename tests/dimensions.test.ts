import { describe, expect, it } from 'vitest';
import { formatDimensions, parseDimensions } from '../packages/shared/src/dimensions.js';
import { validPrice } from '../packages/shared/src/price.js';

describe('physical dimensions', () => {
  it('reads the way sizes are written in the collection', () => {
    expect(parseDimensions('60 × 40 cm')).toEqual({ width: 60, height: 40, depth: null, unit: 'cm' });
    expect(parseDimensions('50 x 75 cm')).toEqual({ width: 50, height: 75, depth: null, unit: 'cm' });
    expect(parseDimensions('12.5×16in')).toEqual({ width: 12.5, height: 16, depth: null, unit: 'in' });
    expect(parseDimensions('30 × 40 × 2.5 cm')).toEqual({ width: 30, height: 40, depth: 2.5, unit: 'cm' });
  });

  it('reads Arabic digits and the Arabic centimetre', () => {
    expect(parseDimensions('٦٠ × ٤٠ سم')).toEqual({ width: 60, height: 40, depth: null, unit: 'cm' });
  });

  it('leaves anything it cannot read for free text rather than guessing', () => {
    for (const text of ['', 'Large', '60 × 40', 'about 60 cm wide', '0 × 40 cm']) expect(parseDimensions(text)).toBeNull();
  });

  it('writes sizes the one way visitors see them', () => {
    expect(formatDimensions({ width: 60, height: 40, depth: null, unit: 'cm' })).toBe('60 × 40 cm');
    expect(formatDimensions({ width: 12.5, height: 16, depth: 2, unit: 'in' })).toBe('12.5 × 16 × 2 in');
  });

  it('round-trips', () => {
    for (const text of ['45 × 45 cm', '40 × 60 cm', '30 × 40 × 2.5 cm', '8 × 10 in']) expect(formatDimensions(parseDimensions(text)!)).toBe(text);
  });
});

describe('prices', () => {
  it('accepts whole and decimal amounts within the currency precision', () => {
    expect(validPrice('180', 'USD')).toBe(true);
    expect(validPrice('180.50', 'USD')).toBe(true);
    expect(validPrice('12.125', 'KWD')).toBe(true);
  });

  it('refuses what a visitor could not pay', () => {
    for (const [value, currency] of [['', 'USD'], ['180.505', 'USD'], ['-5', 'USD'], ['1,200', 'USD'], ['012', 'USD'], ['180', 'XYZ']])
      expect(validPrice(value, currency)).toBe(false);
  });
});
