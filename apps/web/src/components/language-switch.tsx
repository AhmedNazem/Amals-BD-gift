'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { localePath, splitLocale, type Locale } from '@/lib/locale';

const names: Record<Locale, string> = { en: 'English', ar: 'العربية' };

/** This page in the other language. A full page load, because <html lang dir> changes. */
export function LanguageSwitch() {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const other: Locale = lang === 'ar' ? 'en' : 'ar';
  const target = localePath(other, splitLocale(pathname).rest) + (query ? `?${query}` : '');
  return (
    <a className="text-link language-switch" href={target} hrefLang={other} lang={other}>
      {names[other]}
    </a>
  );
}
