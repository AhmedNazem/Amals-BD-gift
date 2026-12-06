'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Wordmark } from './brand';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';

export function CatalogFooter() {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <footer className="site-footer">
      <Wordmark mark="morning" />
      <p>{t('catalog.tagline')}</p>
      <Link href={href('/admin')}>
        {t('nav.artistSpace')}
        <ArrowUpRight size={13} />
      </Link>
    </footer>
  );
}
