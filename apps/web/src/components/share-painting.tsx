'use client';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { setSharing } from '@/lib/share-open';

// The card and its code drawing are only fetched by someone who shares.
const ShareCard = lazy(() => import('./share-card'));

export function SharePainting({ art, whatsapp }: { art: Artwork; whatsapp?: string | null }) {
  const { t } = useTranslation('visitor');
  const [open, setOpen] = useState(false);
  // The card covers the room, so the 3D scene rests while it is open.
  useEffect(() => {
    setSharing(open);
    return () => setSharing(false);
  }, [open]);
  return (
    <>
      <button type="button" className="share-open" onClick={() => setOpen(true)}>
        <Share2 size={15} aria-hidden="true" />
        {t('artwork.share.open')}
      </button>
      {open && <Suspense fallback={null}><ShareCard art={art} whatsapp={whatsapp} onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
