'use client';
import { Recovery } from '@/components/recovery/recovery';
import { useLanguage } from '@/lib/i18n';
import { useRouter } from 'next/navigation';

/** Let visitors rehearse recovery on a healthy deployment. */
export default function ErrorPreview() {
  const { lang, href } = useLanguage();
  const router = useRouter();
  return <Recovery code={500} lang={lang} retry={() => router.replace(href('/'))}/>;
}
