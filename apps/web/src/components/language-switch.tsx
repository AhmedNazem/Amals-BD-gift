'use client';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { localePath, splitLocale, type Locale } from '@/lib/locale';

const names: Record<Locale, string> = { en: 'English', ar: 'العربية' };

/** This page in the other language. A full page load, because <html lang dir> changes. */
export function LanguageSwitch() {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const other: Locale = lang === 'ar' ? 'en' : 'ar';
  const target = localePath(other, splitLocale(pathname).rest);
  // The 3D rooms and an opened painting change the address without a navigation, and pages built ahead of
  // time cannot read the query, so the link is aimed at the whole address as it is at the moment of the click.
  const aim = (link: HTMLAnchorElement) => {
    link.href = localePath(other, splitLocale(location.pathname).rest) + location.search;
  };
  return (
    <a
      className="text-link language-switch"
      href={target}
      hrefLang={other}
      lang={other}
      onPointerDown={(e) => aim(e.currentTarget)}
      onClick={(e) => aim(e.currentTarget)}
    >
      {names[other]}
    </a>
  );
}
