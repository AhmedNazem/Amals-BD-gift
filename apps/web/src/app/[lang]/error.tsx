'use client';
import { useLanguage } from '@/lib/i18n';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { href } = useLanguage();
  return (
    <main className="recovery-page">
      <p className="eyebrow">AMAL / أمل</p>
      <h1>A moment of stillness.</h1>
      <p>We couldn’t open this view. Your collection is still here.</p>
      <button className="button dark" onClick={reset}>
        Try again / حاولي مجدداً
      </button>
      <a href={href('/catalog')}>Browse collection / تصفّح الأعمال</a>
    </main>
  );
}
