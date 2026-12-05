'use client';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
export default function NotFound() {
  const { href } = useLanguage();
  return (
    <main className="recovery-page">
      <p className="eyebrow">AMAL / أمل</p>
      <h1>This wall is empty.</h1>
      <p>The work may be private or no longer on display.</p>
      <Link href={href('/catalog')} className="button dark">
        Back to the collection / العودة للأعمال
      </Link>
    </main>
  );
}
