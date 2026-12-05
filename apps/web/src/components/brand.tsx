'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export function Wordmark({ link = true }: { link?: boolean }) {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  const content = (
    <>
      <span className="brand-en">
        Amal<span className="brand-dot">.</span>
      </span>
    </>
  );
  return link ? (
    <Link href={href('/')} className="wordmark" aria-label={t('nav.home')}>
      {content}
    </Link>
  ) : (
    <span className="wordmark">{content}</span>
  );
}
