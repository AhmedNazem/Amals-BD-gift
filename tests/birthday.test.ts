import { describe, expect, it } from 'vitest';
import { amalDay, isBirthday } from '../apps/web/src/lib/birthday';

describe('birthday', () => {
  it('is 30 November in any year', () => {
    expect(isBirthday('2027-11-30')).toBe(true);
    expect(isBirthday('2030-11-30')).toBe(true);
    expect(isBirthday('2027-11-29')).toBe(false);
    expect(isBirthday('2027-12-01')).toBe(false);
    expect(isBirthday('2027-03-11')).toBe(false);
  });

  it("begins at midnight on Amal's clock, not the visitor's", () => {
    // 21:30 UTC on 29 November is already 00:30 on 30 November in Baghdad.
    expect(isBirthday(amalDay(new Date('2027-11-29T21:30:00Z')))).toBe(true);
    expect(isBirthday(amalDay(new Date('2027-11-29T20:30:00Z')))).toBe(false);
    expect(isBirthday(amalDay(new Date('2027-11-30T20:59:00Z')))).toBe(true);
    expect(isBirthday(amalDay(new Date('2027-11-30T21:00:00Z')))).toBe(false);
  });
});
