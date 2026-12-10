'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus, ZoomIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
      {open && createPortal(<ZoomView {...painting} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function ZoomView({ src, alt, title, onClose }: Painting & { onClose: () => void }) {
  const { t } = useTranslation('visitor');
  const dialog = useRef<HTMLDialogElement>(null);
  const { stage, picture, view, dragging, zoomBy, key, handlers } = usePaintingGestures();
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    element.showModal();
    return () => {
      element.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    // The page underneath listens for Escape, arrows and swipes; none of them may reach it from here.
    <dialog
      ref={dialog}
      className="painting-zoom"
      aria-label={title}
      data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => { event.stopPropagation(); key(event); }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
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
    </dialog>
  );
}
