'use client';
import { useState } from 'react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { money, useLanguage } from '@/lib/i18n';
import { Enquiry } from './artwork-enquiry';

// Size and price, then the artist's own contact links. Visitors never sign in here.
export function ArtworkQuote({ art, settings, preview = false }: {
  art: Artwork; settings: GallerySettings; preview?: boolean;
}) {
  const { t } = useTranslation('visitor');
  const { lang } = useLanguage();
  const options = [{ dimensions: art.dimensions, price: art.price }, ...(art.sizeOptions ?? [])];
  const [size, setSize] = useState(0);
  const selected = options[size] ?? options[0];
  return (
    <section className="collector-enquiry enquiry-block">
      {options.length > 1 && (
        <label>
          {t('collector.size')}
          <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {options.map((v, i) => (
              <option key={v.dimensions} value={i}>{v.dimensions ? `\u2066${v.dimensions}\u2069` : t('collector.originalSize')}</option>
            ))}
          </select>
        </label>
      )}
      <strong className="quote-price"><bdi>{money(selected.price, art.currency, lang)}</bdi></strong>
      {!preview && (settings.email || settings.whatsapp) && <Enquiry art={art} settings={settings} choice={selected} />}
    </section>
  );
}
