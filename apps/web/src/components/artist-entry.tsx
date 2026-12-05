'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { splitLocale } from '@/lib/locale';

export function ArtistEntry() {
  const pathname = usePathname();
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  const page = splitLocale(pathname).rest;
  const admin = page === '/admin' || page.startsWith('/admin/');
  const [canManage, setCanManage] = useState(false);
  useEffect(() => {
    if (admin) return;
    let current: AbortController | undefined;
    function refresh() {
      current?.abort();
      const controller = new AbortController();
      current = controller;
      fetch('/artist-status', { cache: 'no-store', signal: controller.signal })
        .then(async response => response.ok && (await response.json()).canManage === true)
        .then(allowed => { if (!controller.signal.aborted) setCanManage(allowed); })
        .catch(() => { if (!controller.signal.aborted) setCanManage(false); });
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    return () => { current?.abort(); window.removeEventListener('focus', refresh); window.removeEventListener('pageshow', refresh); };
  }, [pathname, admin]);
  if (admin) return null;
  return <nav className={'artist-entry' + (page === '/' ? ' floating-entry' : '')} aria-label={t('nav.artistAccess')}>
    <Link href={href('/admin')} prefetch={false}>{canManage ? t('nav.artistCms') : t('nav.artistLogin')}</Link>
  </nav>;
}
