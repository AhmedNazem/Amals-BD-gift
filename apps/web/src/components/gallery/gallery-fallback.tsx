'use client';
import { RotateCcw, X } from 'lucide-react';
import type { GalleryData } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { Catalog } from '../catalog';
import { leaveCatalogAddress } from './catalog-address';

export function GalleryFallback({data, select, retryScene, failed, stalled, dismiss}: {
  data: GalleryData;
  select: (slug: string, control?: string) => void;
  retryScene: () => void;
  failed: boolean;
  stalled: boolean;
  dismiss: () => void;
}) {
  const { t } = useTranslation('visitor');
  return (
      <>
        <Catalog data={data} onOpen={select} onReturn={() => {
          leaveCatalogAddress();
          retryScene();
        }} />
        {(failed || stalled) && (
          <div className="recovery-banner" role="status">
            <span>
              {stalled
                ? t('gallery.stalled')
                : t('gallery.unavailable')}
            </span>
            <button onClick={retryScene}>
              <RotateCcw size={14} />
              {t('gallery.retry3d')}
            </button>
            <button
              onClick={dismiss}
              aria-label={t('gallery.dismiss')}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </>
    );
}
