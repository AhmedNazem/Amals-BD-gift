import { expect, it } from 'vitest';
import { enquiryDate } from '../apps/web/src/lib/enquiry-date';

it('writes the date an enquiry arrived in the page language', () => {
  expect(enquiryDate('2026-12-09T10:00:00Z', 'en')).toBe('9 December 2026');
  expect(enquiryDate('2026-12-09T10:00:00Z', 'ar')).toBe('٩ كانون الأول ٢٠٢٦');
});

it('uses the day in Baghdad, where she reads it', () => {
  expect(enquiryDate('2026-12-09T22:30:00Z', 'en')).toBe('10 December 2026');
});
