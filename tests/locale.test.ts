import { describe, it, expect } from 'vitest';
import {
  directionOf,
  isLocale,
  localePath,
  needsLocale,
  negotiateLocale,
  pick,
  preferredLocale,
  splitLocale,
} from '../apps/web/src/lib/locale';

describe('isLocale', () => {
  it('accepts only supported locales', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('ar')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale('')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('directionOf', () => {
  it('is rtl for Arabic only', () => {
    expect(directionOf('ar')).toBe('rtl');
    expect(directionOf('en')).toBe('ltr');
  });
});

describe('splitLocale', () => {
  it('separates a leading locale', () => {
    expect(splitLocale('/ar/catalog')).toEqual({ locale: 'ar', rest: '/catalog' });
    expect(splitLocale('/en/gallery/a-rose')).toEqual({ locale: 'en', rest: '/gallery/a-rose' });
  });
  it('treats the bare locale as its home page', () => {
    expect(splitLocale('/ar')).toEqual({ locale: 'ar', rest: '/' });
    expect(splitLocale('/en/')).toEqual({ locale: 'en', rest: '/' });
  });
  it('reports no locale for unprefixed or unknown prefixes', () => {
    expect(splitLocale('/')).toEqual({ locale: null, rest: '/' });
    expect(splitLocale('/catalog')).toEqual({ locale: null, rest: '/catalog' });
    expect(splitLocale('/fr/catalog')).toEqual({ locale: null, rest: '/fr/catalog' });
  });
});

describe('localePath', () => {
  it('prefixes a path', () => {
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('ar', '/catalog')).toBe('/ar/catalog');
  });
  it('keeps query strings and hashes', () => {
    expect(localePath('en', '/?room=gallery')).toBe('/en?room=gallery');
    expect(localePath('ar', '/gallery/a-rose#label')).toBe('/ar/gallery/a-rose#label');
  });
  it('replaces an existing locale instead of stacking it', () => {
    expect(localePath('en', '/ar/catalog')).toBe('/en/catalog');
  });
  it('rejects relative paths', () => {
    expect(() => localePath('en', 'catalog')).toThrow();
  });
});

describe('needsLocale', () => {
  it('is true for unprefixed page paths', () => {
    expect(needsLocale('/')).toBe(true);
    expect(needsLocale('/catalog')).toBe(true);
    expect(needsLocale('/gallery/a-rose')).toBe(true);
    expect(needsLocale('/admin')).toBe(true);
    expect(needsLocale('/fr/catalog')).toBe(true);
  });
  it('is false for localized pages', () => {
    expect(needsLocale('/en')).toBe(false);
    expect(needsLocale('/ar/catalog')).toBe(false);
  });
  it('is false for framework, API, status and file requests', () => {
    expect(needsLocale('/_next/static/chunk.js')).toBe(false);
    expect(needsLocale('/api/v1/gallery')).toBe(false);
    expect(needsLocale('/api/auth/session')).toBe(false);
    expect(needsLocale('/artist-status')).toBe(false);
    expect(needsLocale('/favicon.svg')).toBe(false);
    expect(needsLocale('/rooms/oak.webp')).toBe(false);
  });
});

describe('negotiateLocale', () => {
  it('picks the supported language with the highest weight', () => {
    expect(negotiateLocale('ar-IQ,ar;q=0.9,en-US;q=0.8,en;q=0.7')).toBe('ar');
    expect(negotiateLocale('en-US,en;q=0.9,ar;q=0.8')).toBe('en');
    expect(negotiateLocale('fr-FR,fr;q=0.9,ar;q=0.5')).toBe('ar');
    expect(negotiateLocale('EN-gb')).toBe('en');
  });
  it('keeps the first of equal weights', () => {
    expect(negotiateLocale('en,ar')).toBe('en');
    expect(negotiateLocale('ar,en')).toBe('ar');
  });
  it('returns null when nothing supported is wanted', () => {
    expect(negotiateLocale('fr-FR,de')).toBeNull();
    expect(negotiateLocale('*')).toBeNull();
    expect(negotiateLocale('ar;q=0')).toBeNull();
    expect(negotiateLocale('')).toBeNull();
    expect(negotiateLocale(null)).toBeNull();
  });
});

describe('preferredLocale', () => {
  it('uses a valid remembered locale first', () => {
    expect(preferredLocale('ar')).toBe('ar');
    expect(preferredLocale('en', 'ar')).toBe('en');
  });
  it('then the browser language, then English', () => {
    expect(preferredLocale(undefined, 'ar-EG,ar;q=0.9')).toBe('ar');
    expect(preferredLocale('fr', 'de')).toBe('en');
    expect(preferredLocale(undefined)).toBe('en');
  });
});

describe('pick', () => {
  it('uses Arabic text when present, English otherwise', () => {
    expect(pick('ar', 'Rose', 'وردة')).toBe('وردة');
    expect(pick('ar', 'Rose', '  ')).toBe('Rose');
    expect(pick('ar', 'Rose', undefined)).toBe('Rose');
    expect(pick('en', 'Rose', 'وردة')).toBe('Rose');
  });
});
