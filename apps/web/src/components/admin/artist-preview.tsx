'use client';
import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { InkBloom } from './ink-bloom';
import { Wordmark } from '../brand';
import { LanguageSwitch } from '../language-switch';
import { useLanguage } from '@/lib/i18n';

export function ArtistPreview() {
  const { t, href } = useLanguage();
  return <main className="admin-auth-page">
    <InkBloom/>
    <header className="site-header admin-mobile-header">
      <Wordmark/><div className="header-actions"><LanguageSwitch/>
        <Link className="text-link" href={href('/')}>{t('View gallery', 'المعرض')}<ArrowUpRight size={15}/></Link>
      </div>
    </header>
    <div className="auth-composition">
      <div className="auth-art"><span className="eyebrow">{t('A SMALL SPACE. ENDLESS POSSIBILITIES.', 'مساحة صغيرة. احتمالات لا تنتهي.')}</span>
        <p><span>{t('For everything', 'لكل ما')}</span><em>{t('you’ll create.', 'ستبدعينه.')}</em></p>
      </div>
      <section className="artist-login">
        <Sparkles size={24} strokeWidth={1.3}/>
        <p className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</p>
        <h1>{t('Hello, Amal.', 'مرحباً أمل.')}</h1>
        <p className="login-description">{t('A little preview of your own creative space. Artist sign-in and collection management are coming soon.', 'لمحة عن مساحتكِ الإبداعية. تسجيل دخول الفنانة وإدارة اللوحات سيتوفران قريباً.')}</p>
        <Link className="button dark" href={href('/catalog')}>{t('Explore the collection', 'اكتشفي الأعمال')}<ArrowUpRight size={16}/></Link>
      </section>
    </div>
    <footer className="auth-footer"><span>{t('Made for things yet to bloom.', 'للأشياء التي لم تُزهر بعد.')}</span>
      <Link href={href('/')}>{t('Return to the atelier', 'العودة إلى المرسم')}<ArrowUpRight size={13}/></Link></footer>
  </main>;
}
