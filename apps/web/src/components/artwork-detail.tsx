'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Copy, Check, Mail, MessageCircle, ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { CustomerEnquiry } from './customer-enquiry';
import { useLanguage } from '@/lib/i18n';
export function Enquiry({ art, settings }: { art: Artwork; settings: GallerySettings }) {
  const { t, lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const url = `${settings.siteUrl || 'http://127.0.0.1:3000'}/gallery/${art.slug}`;
  const title = lang === 'ar' && art.titleAr ? art.titleAr : art.title;
  const message = t(
    `Hello Amal, I would like to enquire about “${title}”.\n${url}`,
    `مرحباً أمل، أود الاستفسار عن «${title}».\n${url}`,
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings.email || settings.whatsapp || url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="enquiry-block">
      {settings.email ? (
        <a
          className="button dark"
          href={`mailto:${settings.email}?subject=${encodeURIComponent(`Artwork enquiry: ${title}`)}&body=${encodeURIComponent(message)}`}
        >
          <Mail size={16} />
          {t('Enquire about this piece', 'استفسري عن هذا العمل')}
          <ArrowUpRight size={17} />
        </a>
      ) : settings.whatsapp ? (
        <a
          className="button dark"
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={16} />
          {t('Enquire on WhatsApp', 'استفسري عبر واتساب')}
          <ArrowUpRight size={17} />
        </a>
      ) : (
        <>
          <button className="button dark" disabled>
            {t('Enquiries opening soon', 'الاستفسارات قريباً')}
            <ArrowUpRight size={17} />
          </button>
          <p className="fine-print">
            {t(
              'Artist contact details will be added when the collection is ready.',
              'ستُضاف وسائل التواصل عند اكتمال المجموعة.',
            )}
          </p>
        </>
      )}
      {settings.email && settings.whatsapp && (
        <a
          className="text-link"
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('Or send a WhatsApp message', 'أو أرسلي رسالة واتساب')}
          <ArrowUpRight size={13} />
        </a>
      )}
      <button className="copy-link" onClick={copy}>
        {copied ? <Check size={13} /> : <Copy size={13} />}{' '}
        {copied
          ? t('Copied', 'تم النسخ')
          : settings.email || settings.whatsapp || t('Copy artwork link', 'انسخي رابط العمل')}
      </button>
    </div>
  );
}
export function ArtworkDetail({
  art,
  settings,
  onClose,
  onNeighbor,
  neighbors,
  preview=false,onExitExhibition,
  overlay = false,
}: {
  art: Artwork;
  settings: GallerySettings;
  onClose?: () => void;
  onNeighbor?: (slug: string) => void;
  neighbors?: { previous?: Artwork; next?: Artwork };
  overlay?: boolean;preview?:boolean;onExitExhibition?:()=>void;
}) {
  const { lang, t } = useLanguage();
  const title = lang === 'ar' && art.titleAr ? art.titleAr : art.title;
  const swipe = useRef<{ x: number; y: number } | null>(null);
  if (overlay)
    return (
      <article className="inspection" aria-labelledby="artwork-title">
        <button className="inspection-close" onClick={onClose} aria-label="Close painting">
          Close
        </button>
        <div
          key={art.id}
          className="inspection-wall"
          onTouchStart={(e) => {
            swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            if (!swipe.current) return;
            const dx = e.changedTouches[0].clientX - swipe.current.x,
              dy = e.changedTouches[0].clientY - swipe.current.y;
            swipe.current = null;
            const work = dx < 0 ? neighbors?.next : neighbors?.previous;
            if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5){if(work)onNeighbor?.(work.slug);else onExitExhibition?.();}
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
            <img
              className="inspection-art"
              src={art.image.detail}
              alt={art.alt}
              width={art.image.width}
              height={art.image.height}
            />
          </figure>
          <section className="museum-label">
            <h1 id="artwork-title">{art.title}</h1>
            <p>
              {art.medium}
              <br />
              {art.dimensions}
            </p>

            {art.sample && <small>Generated study · sample price</small>}
            {art.description && <p className="label-story">{art.description}</p>}
            <CustomerEnquiry key={art.id} art={art} preview={preview}/>{!preview && (settings.email||settings.whatsapp) && <Enquiry art={art} settings={settings}/> }
          </section>
        </div>
        <nav className="inspection-neighbors" aria-label="Adjacent artworks">
          {onExitExhibition&&(!neighbors?.previous||!neighbors?.next)&&<button onClick={onExitExhibition}>Return to atelier</button>}
          {neighbors?.previous && (
            <button onClick={() => onNeighbor?.(neighbors.previous!.slug)}>Previous work</button>
          )}
          {neighbors?.next && <button onClick={() => onNeighbor?.(neighbors.next!.slug)}>Next work</button>}
        </nav>
      </article>
    );
  return (
    <article className={`artwork-detail ${overlay ? 'detail-overlay' : ''}`} aria-labelledby="artwork-title">
      <div className="detail-visual">
        <div className="detail-back">
          {onClose ? (
            <button
              className="circle-button"
              onClick={onClose}
              aria-label={t('Close painting', 'إغلاق اللوحة')}
            >
              <X size={20} />
            </button>
          ) : (
            <Link className="text-link" href="/catalog">
              <ArrowLeft size={16} />
              {t('Collection', 'الأعمال')}
            </Link>
          )}
        </div>
        {/* HTML ensures the painting remains usable independently of WebGL. */}

        <img
          className="detail-art"
          src={art.image.detail}
          alt={lang === 'ar' && art.altAr ? art.altAr : art.alt}
          width={art.image.width}
          height={art.image.height}
          fetchPriority="high"
        />
        <div className="art-caption">
          <span>{t('AMAL / SELECTED WORK', 'أمل / أعمال مختارة')}</span>
          <span>{art.dimensions}</span>
        </div>
      </div>
      <div className="detail-label">
        <span className="eyebrow">
          {t('A CLOSER LOOK', 'نظرة أقرب')} <span className="small-flower">✳</span>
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
            {t('Generated study · sample artwork and price', 'دراسة مولّدة · عمل وسعر تجريبيان')}
          </p>
        )}
        <CustomerEnquiry key={art.id} art={art} preview={preview}/>{!preview && (settings.email||settings.whatsapp) && <Enquiry art={art} settings={settings}/> }
        {!overlay && (
          <Link className="text-link explore-link" href={`/?work=${art.slug}`}>
            {t('Find this work in the 3D gallery', 'شاهدي العمل في المعرض ثلاثي الأبعاد')}
            <ArrowUpRight size={17} />
          </Link>
        )}
        {neighbors && (
          <nav className="work-neighbors" aria-label={t('Adjacent artworks', 'الأعمال المجاورة')}>
            {neighbors.previous ? (
              onNeighbor ? (
                <button onClick={() => onNeighbor(neighbors.previous!.slug)}>
                  <ArrowLeft size={17} />
                  {t('Previous work', 'العمل السابق')}
                </button>
              ) : (
                <Link href={`/gallery/${neighbors.previous.slug}`}>
                  <ArrowLeft size={17} />
                  {t('Previous work', 'العمل السابق')}
                </Link>
              )
            ) : (
              <span />
            )}
            {neighbors.next &&
              (onNeighbor ? (
                <button onClick={() => onNeighbor(neighbors.next!.slug)}>
                  {t('Next work', 'العمل التالي')}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <Link href={`/gallery/${neighbors.next.slug}`}>
                  {t('Next work', 'العمل التالي')}
                  <ArrowRight size={17} />
                </Link>
              ))}
          </nav>
        )}
      </div>
    </article>
  );
}
