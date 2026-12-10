import { describe, expect, it } from 'vitest';
import { nameplateLines } from '../apps/web/src/lib/nameplate-lines';

const measure = (text: string) => text.length * 10;

describe('nameplate lines', () => {
  it('keeps a title that fits on one line', () => {
    expect(nameplateLines('A little nocturne', measure, 200)).toEqual(['A little nocturne']);
  });

  it('breaks a long title where the two lines come out most even', () => {
    expect(nameplateLines('The evening the garden kept its promises', measure, 200))
      .toEqual(['The evening the garden', 'kept its promises']);
  });

  it('leaves a single long word whole', () => {
    expect(nameplateLines('Incomprehensibilities', measure, 100)).toEqual(['Incomprehensibilities']);
  });

  it('ignores stray spaces around words', () => {
    expect(nameplateLines('  Quiet   rose ', measure, 200)).toEqual(['Quiet rose']);
  });
});
