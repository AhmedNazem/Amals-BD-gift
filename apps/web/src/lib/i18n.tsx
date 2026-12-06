'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { createInstance } from 'i18next';
import { I18nextProvider, initReactI18next, useTranslation } from 'react-i18next';
import type { Language } from '@amal/shared';
import { resources } from '@/i18n/resources';
import { localePath } from '@/lib/locale';

/** Creates one i18next instance per language. The layout keys this provider by locale. */
export function LanguageProvider({ locale, children }: { locale: Language; children: ReactNode }) {
  const [i18n] = useState(() => {
    const instance = createInstance();
    instance.use(initReactI18next).init({
      lng: locale,
      fallbackLng: 'en',
      resources,
      defaultNS: 'common',
      interpolation: { escapeValue: false },
      initAsync: false,
    });
    return instance;
  });
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

/**
 * Current language for client components.
 * `t(english, arabic)` is the legacy inline form; new strings use i18next keys via useTranslation().
 * `href(path)` keeps internal links in the current language.
 */
export function useLanguage(): {
  lang: Language;
  t: (english: string, translation: string) => string;
  href: (path: string) => string;
} {
  const { i18n } = useTranslation();
  const lang: Language = i18n.language === 'ar' ? 'ar' : 'en';
  return useMemo(
    () => ({
      lang,
      t: (english: string, translation: string) => (lang === 'ar' && translation ? translation : english),
      href: (path: string) => localePath(lang, path),
    }),
    [lang],
  );
}
export function money(value: string, currency: string, lang: Language = 'en') {
  const fraction = Math.max(
    value.split('.')[1]?.length || 0,
    ['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND'].includes(currency)
      ? 3
      : ['CLF', 'UYW'].includes(currency)
        ? 4
        : 0,
  );
  try {
    const format = new Intl.NumberFormat(lang === 'ar' ? 'ar-IQ' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: fraction,
      maximumFractionDigits: Math.max(fraction, 2),
    });
    if (lang !== 'ar') return format.format(Number(value));
    // Isolate Latin symbols such as US$ so right-to-left text does not split them into $US.
    return format
      .formatToParts(Number(value))
      .map((part) => (part.type === 'currency' && /[A-Za-z]/.test(part.value) ? `\u2066${part.value}\u2069` : part.value))
      .join('');
  } catch {
    return `${value} ${currency}`;
  }
}
