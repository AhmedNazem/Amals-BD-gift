'use client';
import { Wordmark } from '../brand';

export function GalleryEntranceCover({progress, browse}: {progress: number; browse: () => void}) {
  return (
        <div className="entrance-cover">
          <div className="loading-signature">
            <Wordmark link={false} />
            <div
              role="progressbar"
              aria-label="Preparing the atelier"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
            </div>
            <div className="loading-meta">
              <span>{String(progress).padStart(2, '0')}%</span>
              <span>Atelier</span>
            </div>
          </div>
          <button
            className="loading-catalog"
            onClick={browse}
          >
            Browse collection
          </button>
        </div>
  );
}
