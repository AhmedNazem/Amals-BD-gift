'use client';
import { useTranslation } from 'react-i18next';
import { Wordmark } from '../brand';

export function GalleryEntranceCover({progress, browse, onRevealed}: {progress: number; browse: () => void; onRevealed: () => void}) {
  const { t } = useTranslation('visitor');
  return (
        <div className="entrance-cover" data-revealing={progress === 100 || undefined}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'hall-unveil') onRevealed();
          }}>
          <div className="loading-signature">
            <Wordmark link={false} mark="candle" />
            <div
              role="progressbar"
              aria-label={t('gallery.preparing')}
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
            </div>
            <div className="loading-meta">
              <span>{String(progress).padStart(2, '0')}%</span>
              <span>{t('gallery.atelierTag')}</span>
            </div>
          </div>
          <button
            className="loading-catalog"
            onClick={browse}
          >
            {t('gallery.browse')}
          </button>
        </div>
  );
}
