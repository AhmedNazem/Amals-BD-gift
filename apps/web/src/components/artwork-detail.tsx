'use client';
import Link from 'next/link';
import { ArrowUpRight, ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { CustomerEnquiry } from './customer-enquiry';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { Enquiry } from './artwork-enquiry';
import { ArtworkInspection } from './artwork-inspection';
import { ZoomablePainting } from './painting-zoom';
import { SharePainting } from './share-painting';
export { Enquiry } from './artwork-enquiry';

export type ArtworkDetailProps = {
  art: Artwork;
  settings: GallerySettings;
  onClose?: () => void;
  onNeighbor?: (slug: string) => void;
  neighbors?: { previous?: Artwork; next?: Artwork };
  overlay?: boolean;preview?:boolean;
};

export function ArtworkDetail(props: ArtworkDetailProps) {
  const { art, settings, onClose, onNeighbor, neighbors, preview = false, overlay = false } = props;
  const { lang, href } = useLanguage();
  const { t } = useTranslation('visitor');
  const title = lang === 'ar' && art.titleAr ? art.titleAr : art.title;
  if (overlay) return <ArtworkInspection {...props} />;
  return (
    <article className={`artwork-detail ${overlay ? 'detail-overlay' : ''}`} aria-labelledby="artwork-title">
      <div className="detail-visual">
        <div className="detail-back">
          {onClose ? (
            <button
              className="circle-button"
              onClick={onClose}
              aria-label={t('artwork.close')}
            >
              <X size={20} />
            </button>
          ) : (
            <Link className="text-link" href={href('/catalog')}>
              <ArrowLeft size={16} />
              {t('nav.collection')}
            </Link>
          )}
        </div>
        {/* HTML ensures the painting remains usable independently of WebGL. */}

        <ZoomablePainting src={art.image.detail} alt={lang === 'ar' && art.altAr ? art.altAr : art.alt} title={title}>
          <img
            className="detail-art"
            src={art.image.detail}
            alt={lang === 'ar' && art.altAr ? art.altAr : art.alt}
            width={art.image.width}
            height={art.image.height}
            fetchPriority="high"
          />
        </ZoomablePainting>
        <div className="art-caption">
          <span>{t('artwork.caption')}</span>
          <span dir="auto">{art.dimensions}</span>
        </div>
      </div>
      <div className="detail-label">
        <span className="eyebrow">
          {t('artwork.closerLook')} <span className="small-flower">✳</span>
        </span>
        <h1 id="artwork-title">{title}</h1>
        <p className="art-medium">
          {lang === 'ar' && art.mediumAr ? art.mediumAr : art.medium}
          {art.dimensions && (
            <>
              <br />
              <bdi>{art.dimensions}</bdi>
            </>
          )}
        </p>
        <p className="art-description">
          {lang === 'ar' && art.descriptionAr ? art.descriptionAr : art.description}
        </p>

        {art.sample && (
          <p className="sample-note">
            {t('artwork.sampleNote')}
          </p>
        )}
        <CustomerEnquiry key={art.id} art={art} preview={preview}/>{!preview && (settings.email||settings.whatsapp) && <Enquiry art={art} settings={settings}/> }
        <div className="detail-links">
          {!overlay && (
            <Link className="text-link explore-link" href={href(`/?work=${art.slug}`)}>
              {t('artwork.findIn3d')}
              <ArrowUpRight size={17} />
            </Link>
          )}
          {!preview && <SharePainting art={art} />}
        </div>
        {neighbors && (
          <nav className="work-neighbors" aria-label={t('artwork.neighbors')}>
            {neighbors.previous ? (
              onNeighbor ? (
                <button onClick={() => onNeighbor(neighbors.previous!.slug)}>
                  <ArrowLeft size={17} />
                  {t('artwork.previous')}
                </button>
              ) : (
                <Link href={href(`/gallery/${neighbors.previous.slug}`)}>
                  <ArrowLeft size={17} />
                  {t('artwork.previous')}
                </Link>
              )
            ) : (
              <span />
            )}
            {neighbors.next &&
              (onNeighbor ? (
                <button onClick={() => onNeighbor(neighbors.next!.slug)}>
                  {t('artwork.next')}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <Link href={href(`/gallery/${neighbors.next.slug}`)}>
                  {t('artwork.next')}
                  <ArrowRight size={17} />
                </Link>
              ))}
          </nav>
        )}
      </div>
    </article>
  );
}
