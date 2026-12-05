import type { Language } from '@amal/shared';

export type Locale = Language;
export const locales: readonly Locale[] = ['en', 'ar'];
export const defaultLocale: Locale = 'en';
/** Remembers the visitor's language between visits. Set by the language switch in Phase 3. */
export const localeCookie = 'NEXT_LOCALE';

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'ar';
}

export function directionOf(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/** Splits a pathname (no query string) into its leading locale and the rest. */
export function splitLocale(pathname: string): { locale: Locale | null; rest: string } {
  const [, first = '', ...others] = pathname.split('/');
  if (!isLocale(first)) return { locale: null, rest: pathname || '/' };
  const rest = ('/' + others.join('/')).replace(/\/$/, '') || '/';
  return { locale: first, rest };
}

/** Builds the URL of an absolute app path in a language, keeping any query string or hash. */
export function localePath(locale: Locale, path = '/'): string {
  if (!path.startsWith('/')) throw new Error(`localePath expects an absolute path, got "${path}"`);
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const suffix = cut === -1 ? '' : path.slice(cut);
  const { rest } = splitLocale(pathname);
  return `/${locale}${rest === '/' ? '' : rest}${suffix}`;
}

/** True when a request is for a page whose URL has no supported language yet. */
export function needsLocale(pathname: string): boolean {
  if (pathname.startsWith('/_next/') || pathname === '/artist-status') return false;
  if (pathname === '/api' || pathname.startsWith('/api/')) return false;
  const last = pathname.split('/').pop() ?? '';
  if (/\.[a-z0-9]+$/i.test(last)) return false;
  return splitLocale(pathname).locale === null;
}

export function preferredLocale(remembered: string | null | undefined): Locale {
  return isLocale(remembered) ? remembered : defaultLocale;
}
