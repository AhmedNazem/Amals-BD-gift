'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GalleryData } from '@amal/shared';
import { GalleryExperience } from '@/components/gallery/experience';
export default function PrivatePreview() {
  const { t } = useTranslation('adminRoom');
  const [data, setData] = useState<GalleryData | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const receive = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === parent && e.data?.type === 'amal-room-preview')
        setData(e.data.data);
    };
    window.addEventListener('message', receive);
    parent.postMessage('amal-preview-ready', location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  return data ? <GalleryExperience data={data} preview /> : <p>{t('openFromStudio')}</p>;
}
