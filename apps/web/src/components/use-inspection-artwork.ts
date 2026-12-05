'use client';
import { useEffect, useState } from 'react';
import type { Artwork } from '@amal/shared';

export function useInspectionArtwork(requested: Artwork) {
  const [frame, setFrame] = useState({ art: requested, failed: false });
  useEffect(() => {
    if (frame.art === requested) return;
    let current = true;
    const image = new Image();
    image.src = requested.image.detail;
    const finish = (failed: boolean) => {
      if (current) setFrame({ art: requested, failed });
    };
    image.decode().then(() => finish(false), () => finish(true));
    return () => { current = false; };
  }, [requested, frame.art]);
  return {
    art: frame.art,
    loading: frame.art !== requested,
    failed: frame.failed,
    imageFailed: () => setFrame({ art: frame.art, failed: true }),
  };
}
