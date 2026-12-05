'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export default function NotFound() {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <main className="recovery-page">
      <p className="eyebrow">{t('recovery.eyebrow')}</p>
      <h1>{t('recovery.notFoundTitle')}</h1>
      <p>{t('recovery.notFoundBody')}</p>
      <Link href={href('/catalog')} className="button dark">
        {t('recovery.backToCollection')}
      </Link>
    </main>
  );
}
