import { expect, it } from 'vitest';
import { previewFlag } from '../apps/web/src/lib/preview-switch';

it('shows the sample gallery on Vercel until the website knows where its API is', () => {
  expect(previewFlag({ VERCEL: '1' })).toBe('1');
  expect(previewFlag({ VERCEL: '1', API_INTERNAL_URL: '' })).toBe('1');
});

it('opens the real gallery and dashboard once the API address is set', () => {
  expect(previewFlag({ VERCEL: '1', API_INTERNAL_URL: 'https://amal-gallery-api.onrender.com' })).toBe('');
});

it('never turns sample mode on by itself away from Vercel', () => {
  expect(previewFlag({})).toBe('');
});

it('keeps an explicit choice either way', () => {
  expect(previewFlag({ NEXT_PUBLIC_STOREFRONT_PREVIEW: '1' })).toBe('1');
  expect(previewFlag({ VERCEL: '1', NEXT_PUBLIC_STOREFRONT_PREVIEW: '0' })).toBe('0');
});
