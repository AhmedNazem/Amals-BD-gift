'use client';
import { RotateCcw, X } from 'lucide-react';
import type { GalleryData } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { Catalog } from '../catalog';

export function GalleryFallback({data, select, retryScene, failed, stalled, dismiss}: {
  data: GalleryData;
  select: (slug: string, control?: string) => void;
  retryScene: () => void;
  failed: boolean;
  stalled: boolean;
  dismiss: () => void;
}) {
  const { t } = useLanguage();
  return (
      <>
        <Catalog data={data} onOpen={(slug) => select(slug, `catalog-${slug}`)} onReturn={retryScene} />
        {(failed || stalled) && (
          <div className="recovery-banner" role="status">
            <span>
              {stalled
                ? t(
                    'The room is taking a little longer. Browse the collection while it prepares.',
                    'يحتاج المرسم إلى وقت أطول. تصفّحي الأعمال في هذه الأثناء.',
                  )
                : t(
                    'The 3D room is unavailable. The full collection is here.',
                    'الغرفة ثلاثية الأبعاد غير متاحة. يمكنك تصفّح الأعمال كاملة.',
                  )}
            </span>
            <button onClick={retryScene}>
              <RotateCcw size={14} />
              {t('Retry 3D', 'إعادة المحاولة')}
            </button>
            <button
              onClick={dismiss}
              aria-label={t('Dismiss status', 'إخفاء الحالة')}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </>
    );
}
