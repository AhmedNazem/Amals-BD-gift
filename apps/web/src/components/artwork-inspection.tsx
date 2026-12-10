'use client';
import { useRef } from 'react';
import Link from 'next/link';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { useInspectionArtwork } from './use-inspection-artwork';
import { CustomerEnquiry } from './customer-enquiry';
import { Enquiry } from './artwork-enquiry';
import type { ArtworkDetailProps } from './artwork-detail';
import { LanguageSwitch } from './language-switch';
import { ZoomablePainting } from './painting-zoom';
import { SharePainting } from './share-painting';

export function ArtworkInspection({
  art: requested, settings, onClose, onNeighbor, neighbors, preview, closeHref, workHref, extra,
}: ArtworkDetailProps) {
  const { art, failed, imageFailed, loading } = useInspectionArtwork(requested);
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const title = pick(lang, art.title, art.titleAr);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const way = (label: string, work?: Artwork) => work && (workHref
    ? <Link href={workHref(work.slug)}>{label}</Link>
    : <button onClick={() => onNeighbor?.(work.slug)}>{label}</button>);
  return (
      <article className="inspection" aria-labelledby="artwork-title">
        {closeHref ? (
          <Link className="inspection-close" href={closeHref} aria-label={t('artwork.close')}>{t('nav.close')}</Link>
        ) : (
          <button className="inspection-close" onClick={onClose} aria-label={t('artwork.close')}>{t('nav.close')}</button>
        )}
        <div className="inspection-language">
          <LanguageSwitch />
          {!preview && <SharePainting art={art} />}
        </div>
        <div
          key={art.id}
          className="inspection-wall"
          aria-busy={loading}
          onTouchStart={(e) => {
            swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!swipe.current) return;
            const dx = e.changedTouches[0].clientX - swipe.current.x,
              dy = e.changedTouches[0].clientY - swipe.current.y;
            swipe.current = null;
            const work = dx < 0 ? neighbors?.next : neighbors?.previous;
            if (work && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) onNeighbor?.(work.slug);
          }}
        >
          <svg className="water-filter" aria-hidden="true">
            <defs>
              <filter id="wet-paper" x="-12%" y="-12%" width="124%" height="124%">
                <feTurbulence
                  type="turbulence"
                  baseFrequency=".013 .021"
                  numOctaves="2"
                  seed="7"
                  result="wave"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="wave"
                  xChannelSelector="R"
                  yChannelSelector="G"
                  scale="0"
                >
                  <animate
                    attributeName="scale"
                    values="34;17;-5;0"
                    keyTimes="0;.33;.67;1"
                    dur=".85s"
                    fill="freeze"
                  />
                </feDisplacementMap>
              </filter>
            </defs>
          </svg>
          <figure className="mount">
            {failed ? <p role="status">{t('artwork.imageUnavailable', { title })}</p> : (
              <ZoomablePainting src={art.image.detail} alt={pick(lang, art.alt, art.altAr)} title={title}>
                <img
                  className="inspection-art"
                  src={art.image.detail}
                  alt={pick(lang, art.alt, art.altAr)}
                  width={art.image.width}
                  height={art.image.height}
                  onError={imageFailed}
                />
              </ZoomablePainting>
            )}
          </figure>
          <section className="museum-label">
            <h1 id="artwork-title">{title}</h1>
            <p>
              {pick(lang, art.medium, art.mediumAr)}
              <br />
              <bdi>{art.dimensions}</bdi>
            </p>

            {art.sample && <small>{t('artwork.sampleNoteShort')}</small>}
            {art.description && <p className="label-story">{pick(lang, art.description, art.descriptionAr)}</p>}
            <CustomerEnquiry key={art.id} art={art} preview={preview}/>{!preview && (settings.email||settings.whatsapp) && <Enquiry art={art} settings={settings}/> }
            {extra}
          </section>
        </div>
        <nav className="inspection-neighbors" aria-label={t('artwork.neighbors')}>
          {way(t('artwork.previous'), neighbors?.previous)}
          {way(t('artwork.next'), neighbors?.next)}
        </nav>
      </article>
    );
}
