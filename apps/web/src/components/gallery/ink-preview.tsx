'use client';
import { useId } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Artwork, Motif } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { GinkgoPreview } from './ginkgo-preview';

function organicPath(motif: Motif) {
  if (motif === 'leaf') return 'M 109 498 C 80 330 151 113 500 75 C 540 330 431 540 109 498 Z';
  if (motif === 'music')
    return 'M 370 61 C 415 111 467 124 489 185 C 516 258 470 313 426 327 C 452 257 419 216 377 202 L 377 420 C 377 505 271 549 218 505 C 147 445 260 352 335 384 L 335 80 Z';
  const points = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = 207 + 39 * Math.cos(7 * a) + 9 * Math.sin(13 * a);
    return `${300 + Math.cos(a) * r},${300 + Math.sin(a) * r}`;
  });
  return `M ${points.join(' L ')} Z`;
}
export function InkPreview({ preview, active, imageFailed, onSelect }: {
  preview?: Artwork;
  active?: Artwork;
  imageFailed: boolean;
  onSelect: (slug: string) => void;
}) {
  const { lang, t } = useLanguage();
  const uid = useId().replace(/:/g, '');
  return (
    <div className="ink-preview">
      {preview?.slug === 'the-way-leaves-listen' && preview.motif === 'leaf' && preview.sample ? (
        <GinkgoPreview art={preview} alt={(lang === 'ar' && preview.altAr) || preview.alt}/>
      ) : preview && (
        <svg
          key={preview.id}
          viewBox="0 0 600 600"
          aria-label={lang === 'ar' ? preview.altAr : preview.alt}
        >
          <defs>
            <filter
              id={`wash-${uid}`}
              x="-35%"
              y="-35%"
              width="170%"
              height="170%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency=".014 .022"
                numOctaves="3"
                seed={preview.motif === 'rose' ? 11 : 5}
                result="flow"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="flow"
                scale="78"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
            <clipPath id={`motif-${uid}`}>
              <path d={organicPath(preview.motif)} />
            </clipPath>
            <mask id={`mask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
              <g filter={`url(#wash-${uid})`}>
                <g clipPath={`url(#motif-${uid})`}>
                  <circle className="ink-tide" cx="302" cy="330" r="415" fill="white" />
                </g>
                {Array.from({ length: 15 }, (_, i) => {
                  const a = i * 2.4,
                    r = 190 + (i % 4) * 27;
                  return (
                    <circle
                      key={i}
                      className="ink-bead"
                      cx={300 + Math.cos(a) * r}
                      cy={300 + Math.sin(a) * r}
                      r={3 + (i % 4) * 2.7}
                      style={{ animationDelay: 0.64 + i * 0.045 + 's' }}
                      fill="white"
                    />
                  );
                })}
              </g>
            </mask>
          </defs>
          <ellipse className="falling-ink" cx="302" cy="330" rx="4.5" ry="6" fill="#c9c5c1" />
          <image
            href={preview.image.detail}
            x="0"
            y="0"
            width="600"
            height="600"
            preserveAspectRatio="xMidYMid slice"
            mask={`url(#mask-${uid})`}
          />
        </svg>
      )}
      <div className="preview-label">
        <h2>{lang === 'ar' && active?.titleAr ? active.titleAr : active?.title}</h2>
        {active && (
          <button className="text-link" onClick={() => onSelect(active.slug)}>
            {t('Open this work', 'افتحي هذا العمل')}
            <ArrowRight size={17} />
          </button>
        )}
        {imageFailed && (
          <small role="status">
            {t(
              'Preview unavailable. You can still open the work.',
              'المعاينة غير متاحة. يمكنك فتح العمل.',
            )}
          </small>
        )}
      </div>
    </div>
  );
}
