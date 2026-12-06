'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export function Wordmark({ link = true, mark = 'door' }: { link?: boolean; mark?: 'door' | 'candle' | 'morning' }) {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  const content = <Image className={'ml-mark ml-' + mark} src={'/identity/' + mark + '.svg'} width={184} height={138} unoptimized alt={link ? '' : t('nav.artistName')} />;
  return link ? (
    <Link href={href('/')} className="wordmark" aria-label={t('nav.home')}>
      {content}
    </Link>
  ) : (
    <span className="wordmark">{content}</span>
  );
}
