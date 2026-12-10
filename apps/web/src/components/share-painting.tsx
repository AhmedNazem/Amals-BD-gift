'use client';
import { lazy, Suspense, useState } from 'react';
import { Share2 } from 'lucide-react';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';

// The card and its code drawing are only fetched by someone who shares.
const ShareCard = lazy(() => import('./share-card'));

export function SharePainting({ art }: { art: Artwork }) {
  const { t } = useTranslation('visitor');
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="share-open" onClick={() => setOpen(true)}>
        <Share2 size={15} aria-hidden="true" />
        {t('artwork.share.open')}
      </button>
      {open && <Suspense fallback={null}><ShareCard art={art} onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
