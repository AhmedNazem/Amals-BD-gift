'use client';
import { ArrowRight } from 'lucide-react';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { PaperPreview } from './paper-preview';
import { revealPreviewKey } from './reveal-presentation';

export function InkPreview({ preview, active, imageFailed, onSelect }: {
  preview?: Artwork;
  active?: Artwork;
  imageFailed: boolean;
  onSelect: (slug: string) => void;
}) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <div className="ink-preview">
      <div className="preview-stage">
        {preview && <PaperPreview key={revealPreviewKey(preview)} art={preview}
          alt={(lang === 'ar' && preview.altAr) || preview.alt}/>}
      </div>
      <div className="preview-label">
        <h2>{lang === 'ar' && active?.titleAr ? active.titleAr : active?.title}</h2>
        {active && (
          <button className="text-link" onClick={() => onSelect(active.slug)}>
            {t('menu.openWork')}
            <ArrowRight size={17} />
          </button>
        )}
        {imageFailed && (
          <small role="status">
            {t('menu.previewFailed')}
          </small>
        )}
      </div>
    </div>
  );
}
