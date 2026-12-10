'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useAdmin } from '../admin-context';
import { PrivateLetter } from '../private-letter';
import { sectionPath } from '../dashboard-sections';

/** Her private letter. Only the artist has one; anyone else signed in is sent to the collection. */
export function LetterPage() {
  const { href } = useLanguage();
  const router = useRouter();
  const {owner, load} = useAdmin();
  const artist = owner.role === 'artist';
  useEffect(() => { if (!artist) router.replace(href(sectionPath('collection'))); }, [artist, router, href]);
  return artist ? <div className="dashboard-view"><PrivateLetter onSaved={load} /></div> : null;
}
