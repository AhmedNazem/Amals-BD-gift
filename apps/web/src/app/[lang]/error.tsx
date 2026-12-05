'use client';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <main className="recovery-page">
      <p className="eyebrow">{t('recovery.eyebrow')}</p>
      <h1>{t('recovery.errorTitle')}</h1>
      <p>{t('recovery.errorBody')}</p>
      <button className="button dark" onClick={reset}>
        {t('recovery.tryAgain')}
      </button>
      <a href={href('/catalog')}>{t('recovery.browse')}</a>
    </main>
  );
}
