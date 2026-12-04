'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { Search, ArrowUpRight, X, ArrowRight } from 'lucide-react';
import type { Artwork, GallerySettings, Motif } from '@amal/shared';
import { Wordmark } from '../brand';
import { useLanguage } from '@/lib/i18n';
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
export function InkMenu({
  room,
  artworks,
  settings,
  music,
  onClose,
  onSelect,
  onRoom,
  onCatalog,
}: {
  room: 'home' | 'gallery';
  artworks: Artwork[];
  settings: GallerySettings;
  music: { enabled: boolean; toggle: () => void };
  onClose: () => void;
  onSelect: (slug: string) => void;
  onRoom: (room: 'home' | 'gallery') => void;
  onCatalog: () => void;
}) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(artworks[0]);
  const [preview, setPreview] = useState(artworks[0]);
  const [imageFailed, setImageFailed] = useState(false);
  const uid = useId().replace(/:/g, '');
  const touchSelection = useRef(false);
  useEffect(() => {
    let stale = false;
    if (!active) return;
    const img = new Image();
    img.src = active?.image.detail || '';
    img
      .decode()
      .then(() => {
        if (!stale) {
          setPreview(active);
          setImageFailed(false);
        }
      })
      .catch(() => {
        if (!stale) setImageFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [active]);
  const filtered = artworks.filter((a) =>
    `${a.title} ${a.titleAr}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section
      className="ink-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t('Explore Amal’s collection', 'اكتشفي أعمال أمل')}
    >
      <header className="site-header">
        <Wordmark link={false} />
        <button className="text-link" onClick={onClose}>
          {t('Close', 'إغلاق')}
          <X size={18} />
        </button>
      </header>
      <div className="menu-content">
        <nav className="menu-main-links">
          <button onClick={onCatalog}>
            {t('All works', 'جميع الأعمال')}
            <ArrowUpRight size={20} />
          </button>
          <button onClick={() => onRoom('home')}>{room === 'gallery' ? t('Return to atelier', 'العودة إلى المرسم') : t('The atelier', 'المرسم')}</button>
          <button onClick={() => onRoom('gallery')}>{t('The gallery', 'المعرض')}</button>
        </nav>
        <div className="menu-works">
          <label className="menu-search">
            <Search size={16} />
            <input
              type="search"
              aria-label={t('Search artwork titles', 'البحث بعناوين الأعمال')}
              placeholder={t('Search the works', 'ابحثي عن شيء جميل…')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <ol>
            {filtered.map((a, i) => (
              <li key={a.id}>
                <button
                  className={active?.id === a.id ? 'active' : ''}
                  onMouseEnter={() => setActive(a)}
                  onFocus={() => setActive(a)}
                  onPointerDown={(e) => {
                    touchSelection.current = e.pointerType === 'touch';
                  }}
                  onClick={() => {
                    if (touchSelection.current) {
                      setActive(a);
                      touchSelection.current = false;
                    } else onSelect(a.slug);
                  }}
                >
                  <span className="menu-work-number">{(i + 1).toString().padStart(2, '0')}</span>
                  <span>{lang === 'ar' && a.titleAr ? a.titleAr : a.title}</span>
                  <ArrowUpRight size={20} />
                </button>
              </li>
            ))}
          </ol>
          {!filtered.length && <p>{t('No paintings found.', 'لا توجد لوحات مطابقة.')}</p>}
        </div>
        <div className="ink-preview">
          {preview && (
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
      </div>
      <footer className="menu-footer">
        <div>
          <button type="button" className="text-link" aria-pressed={music.enabled} onClick={music.toggle}>
            {music.enabled ? t('Music on', 'الموسيقى مفعّلة') : t('Music off', 'الموسيقى متوقفة')}
          </button>
          {settings.instagram ? (
            <a href={settings.instagram} target="_blank" rel="noreferrer">
              Instagram
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <span>Instagram · {t('soon', 'قريباً')}</span>
          )}
          {settings.email ? (
            <a href={`mailto:${settings.email}`}>
              {t('Say hello', 'قولي مرحباً')}
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <span>{t('Contact · soon', 'التواصل · قريباً')}</span>
          )}
        </div>
      </footer>
    </section>
  );
}
