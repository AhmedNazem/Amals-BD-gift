'use client';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import type { Artwork, GallerySettings, RoomLayout } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';

/** The private draft, walked through in a full-screen frame that receives the unsaved layout. */
export function RoomWalkthrough({ settings, layout, artworks, onClose }: {
  settings: GallerySettings;
  layout: RoomLayout;
  artworks: Artwork[];
  onClose: () => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { href } = useLanguage();
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const ready = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data !== 'amal-preview-ready') return;
      frame.current.contentWindow?.postMessage(
        { type: 'amal-room-preview', data: { settings: { ...settings, roomLayout: layout }, artworks, total: artworks.length } },
        location.origin,
      );
    };
    window.addEventListener('message', ready);
    return () => window.removeEventListener('message', ready);
  }, [layout, artworks, settings]);
  return (
    <div className="studio-preview">
      <iframe ref={frame} title={t('previewTitle')} src={href('/admin/room-preview')} />
      <button className="button dark" onClick={onClose}>
        <ArrowLeft size={15} />
        {t('back')}
      </button>
    </div>
  );
}
