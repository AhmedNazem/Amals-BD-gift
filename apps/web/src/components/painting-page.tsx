'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { ArtworkInspection } from './artwork-inspection';
import type { ArtworkDetailProps } from './artwork-detail';

type Props = Required<Pick<ArtworkDetailProps, 'art' | 'settings' | 'neighbors'>>;

/**
 * A painting's own address, reached by a shared link, a reload or the language switch:
 * the same full-screen view as when the painting is opened from a room or the collection.
 */
export function PaintingPage({ art, settings, neighbors }: Props) {
  const router = useRouter();
  const { href } = useLanguage();
  const collection = href('/catalog');
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('input,textarea,select')) return;
      const work = event.key === 'ArrowLeft' ? neighbors.previous : event.key === 'ArrowRight' ? neighbors.next : null;
      if (event.key === 'Escape') router.push(collection);
      else if (work) { event.preventDefault(); router.push(href(`/gallery/${work.slug}`)); }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [router, href, collection, neighbors]);
  return (
    <main className="detail-dialog">
      <ArtworkInspection
        art={art}
        settings={settings}
        neighbors={neighbors}
        closeHref={collection}
        workHref={(slug) => href(`/gallery/${slug}`)}
        onNeighbor={(slug) => router.push(href(`/gallery/${slug}`))}
      />
    </main>
  );
}
