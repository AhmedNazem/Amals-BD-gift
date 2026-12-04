'use client';
import Link from 'next/link';
import { ArrowUpRight, LogOut } from 'lucide-react';
import { Wordmark, Flower } from '../brand';
import { ArtistLogin } from './login';
import type { Owner } from './dashboard-types';
import { useLanguage } from '@/lib/i18n';

export function DashboardAuth({owner, checking, load, signOut}: {
  owner: Owner | null;
  checking: boolean;
  load: () => void;
  signOut: () => void;
}) {
  const { t } = useLanguage();
  const heading = (
    <header className="site-header admin-mobile-header">
      <Wordmark />
      <div className="header-actions">
        <Link className="text-link" href="/">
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
          <Flower />
          {t('Opening the artist’s space…', 'جارٍ فتح مساحة الفنانة…')}
        </div>
      </main>
    );
  if (!owner)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="auth-composition">
          <div className="auth-art">
            <Flower />
            <span className="eyebrow">
              {t('A SMALL SPACE. ENDLESS POSSIBILITIES.', 'مساحة صغيرة. احتمالات لا تنتهي.')}
            </span>
            <p>
              {t('For everything', 'لكل ما')}
              <br />
              <em>{t('you’ll create.', 'ستبدعينه.')}</em>
            </p>
          </div>
          <ArtistLogin onSuccess={load} />
        </div>
        <footer className="auth-footer">
          <span>{t('An invitation-only space for the artist.', 'مساحة خاصة بالفنانة المدعوة.')}</span>
          <Link href="/catalog">
            {t('Explore the collection', 'اكتشفي الأعمال')}
            <ArrowUpRight size={13} />
          </Link>
        </footer>
      </main>
    );
  if (!owner.twoFactorEnabled)
    return (
      <main className="admin-auth-page">
        {heading}
        <div className="auth-composition">
          <div className="auth-art">
            <Flower />
            <p>
              {t('Yours to', 'مساحة')}
              <br />
              <em>{t('make & keep.', 'لكِ وحدكِ.')}</em>
            </p>
          </div>
          <ArtistLogin enroll onSuccess={load} />
        </div>
        <button className="auth-signout text-link" onClick={signOut}>
          <LogOut size={15} />
          {t('Sign out', 'تسجيل الخروج')}
        </button>
      </main>
    );
  return null;
}
