'use client';
import { Recovery } from '@/components/recovery/recovery';
import { useLanguage } from '@/lib/i18n';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <Recovery code={500} lang={useLanguage().lang} retry={retry}/>;
}
