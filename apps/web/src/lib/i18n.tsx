'use client';
import type { ReactNode } from 'react';
import type { Language } from '@amal/shared';
export function LanguageProvider({ children }: { children: ReactNode }) {
  return children;
}
export const useLanguage = (): { lang: Language; t: (english: string, translation: string) => string } => ({
  lang: 'en',
  t: (english) => english,
});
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
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-IQ' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: fraction,
      maximumFractionDigits: Math.max(fraction, 2),
    }).format(Number(value));
  } catch {
    return `${value} ${currency}`;
  }
}
