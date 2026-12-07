'use client';
import { Recovery } from '@/components/recovery/recovery';
import { useLanguage } from '@/lib/i18n';

export default function NotFound() {
  return <Recovery code={404} lang={useLanguage().lang}/>;
}
