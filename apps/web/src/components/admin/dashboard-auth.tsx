'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Wordmark } from '../brand';
import { ArtistLogin } from './login';
import { InkBloom } from './ink-bloom';
import type { Owner } from './dashboard-types';
import { useLanguage } from '@/lib/i18n';
import { LanguageSwitch } from '../language-switch';

export function DashboardAuth({owner, checking, load, error}: {
  owner: Owner | null;
  checking: boolean;
  load: () => void;
  signOut: () => void;
  error: string;
}) {
  const { t, href } = useLanguage();
  const heading = (
    <header className="site-header admin-mobile-header">
      <Wordmark />
      <div className="header-actions">
        <LanguageSwitch />
        <Link className="text-link" href={href('/')}>
          {t('View gallery', 'المعرض')}
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </header>
  );
  if (checking && !owner)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="admin-loading" role="status">
          <Wordmark link={false} mark="candle" />
          <span>{t('Opening the artist’s space…', 'جارٍ فتح مساحة الفنانة…')}</span>
        </div>
      </main>
    );
  if (!owner)
    return (
      <main className="admin-auth-page">
        <InkBloom />
        {heading}
        <div className="auth-composition">
          <div className="auth-art">
            <span className="eyebrow">
              {t('A SMALL SPACE. ENDLESS POSSIBILITIES.', 'مساحة صغيرة. احتمالات لا تنتهي.')}
            </span>
            <p>
              <span>{t('For everything', 'لكل ما')}</span>
              <em>{t('you’ll create.', 'ستبدعينه.')}</em>
            </p>
          </div>
          <div>
            {error && <div className="admin-message error" role="alert"><span>{error}</span>
              <button onClick={load}>{t('Try again', 'حاولي مجدداً')}</button></div>}
            <ArtistLogin onSuccess={load} />
          </div>
        </div>
        <footer className="auth-footer">
          <span>{t('An invitation-only space for the artist.', 'مساحة خاصة بالفنانة المدعوة.')}</span>
          <Link href={href('/catalog')}>
            {t('Explore the collection', 'اكتشفي الأعمال')}
            <ArrowUpRight size={13} />
          </Link>
        </footer>
      </main>
    );
  return null;
}
