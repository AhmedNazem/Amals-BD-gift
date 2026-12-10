'use client';
import { useState, type ReactNode } from 'react';
import { Minus, Plus, ZoomIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FullScreenDialog } from './full-screen-dialog';
import { usePaintingGestures } from './use-painting-gestures';

type Painting = { src: string; alt: string; title: string };

/** The painting on the page, which opens full screen to look at the brushwork. */
export function ZoomablePainting({ children, ...painting }: Painting & { children: ReactNode }) {
  const { t } = useTranslation('visitor');
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="painting-open" onClick={() => setOpen(true)} aria-label={t('artwork.zoom.open')}>
        {children}
        <ZoomIn aria-hidden="true" size={18} />
      </button>
      {open && <ZoomView {...painting} onClose={() => setOpen(false)} />}
    </>
  );
}

function ZoomView({ src, alt, title, onClose }: Painting & { onClose: () => void }) {
  const { t } = useTranslation('visitor');
  const { stage, picture, view, dragging, zoomBy, key, handlers } = usePaintingGestures();
  return (
    <FullScreenDialog className="painting-zoom" label={title} onClose={onClose} onKeyDown={key}>
      <div ref={stage} className="painting-zoom-stage" data-zoomed={view.scale > 1 || undefined} {...handlers}>
        <img
          ref={picture}
          src={src}
          alt={alt}
          draggable={false}
          data-dragging={dragging || undefined}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <button type="button" className="painting-zoom-close" onClick={onClose}>{t('nav.close')}</button>
      <p className="painting-zoom-hint" data-gone={view.scale > 1 || undefined}>{t('artwork.zoom.hint')}</p>
      <div className="painting-zoom-controls">
        <button type="button" onClick={() => zoomBy(1 / 1.5)} aria-disabled={view.scale <= 1} aria-label={t('artwork.zoom.out')}>
          <Minus size={20} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoomBy(1.5)} aria-label={t('artwork.zoom.in')}>
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
    </FullScreenDialog>
  );
}
