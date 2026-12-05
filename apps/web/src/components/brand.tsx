'use client';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
export function Wordmark({ link = true }: { link?: boolean }) {
  const { href } = useLanguage();
  const content = (
    <>
      <span className="brand-en">
        Amal<span className="brand-dot">.</span>
      </span>
    </>
  );
  return link ? (
    <Link href={href('/')} className="wordmark" aria-label="Amal, home">
      {content}
    </Link>
  ) : (
    <span className="wordmark">{content}</span>
  );
}
