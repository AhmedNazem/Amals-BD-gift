'use client';
import { useSyncExternalStore } from 'react';
import { Recovery } from './recovery';
import { directionOf, splitLocale } from '@/lib/locale';

const subscribe = () => () => {};
const clientLocale = () => splitLocale(window.location.pathname).locale ?? (navigator.language.startsWith('ar') ? 'ar' : 'en');

export function RecoveryDocument({ code, retry }: { code: 404 | 500; retry?: () => void }) {
  const lang = useSyncExternalStore(subscribe, clientLocale, () => 'en' as const);
  return <html lang={lang} dir={directionOf(lang)}><head>
    <title>{code} · {lang === 'ar' ? 'مساحة لأمل' : 'A room for Amal'}</title>
    <meta name="robots" content="noindex,nofollow"/>
  </head><body><Recovery code={code} lang={lang} retry={retry}/></body></html>;
}
