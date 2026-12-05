'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Wordmark } from './brand';
import { useLanguage } from '@/lib/i18n';

export function CatalogFooter() {
  const { t, href } = useLanguage();
  return (
    <footer className="site-footer">
      <Wordmark />
      <p>{t('A quiet place for things that bloom.', 'مساحة هادئة للأشياء التي تُزهر.')}</p>
      <Link href={href('/admin')}>
        {t('Artist space', 'مساحة الفنانة')}
        <ArrowUpRight size={13} />
      </Link>
    </footer>
  );
}
