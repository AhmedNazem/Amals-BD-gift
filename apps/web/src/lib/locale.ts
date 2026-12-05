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

/** Best supported language in an Accept-Language header, or null when none is wanted. */
export function negotiateLocale(header: string | null | undefined): Locale | null {
  let best: { locale: Locale; weight: number } | null = null;
  for (const part of (header ?? '').split(',')) {
    const [tag = '', ...params] = part.split(';').map((piece) => piece.trim());
    const base = tag.toLowerCase().split('-')[0];
    if (!isLocale(base)) continue;
    const q = params.find((param) => param.startsWith('q='));
    const weight = q ? Number(q.slice(2)) : 1;
    if (weight > 0 && (!best || weight > best.weight)) best = { locale: base, weight };
  }
  return best?.locale ?? null;
}

/** Remembered choice first, then the browser's language, then English. */
export function preferredLocale(remembered: string | null | undefined, acceptLanguage?: string | null): Locale {
  if (isLocale(remembered)) return remembered;
  return negotiateLocale(acceptLanguage) ?? defaultLocale;
}

/** Arabic text when this is the Arabic page and a translation exists; English otherwise. */
export function pick(locale: Locale, english: string, arabic: string | null | undefined): string {
  return locale === 'ar' && arabic?.trim() ? arabic : english;
}
