'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, ArrowUpRight, X } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { Wordmark } from '../brand';
import { useLanguage } from '@/lib/i18n';
import { InkPreview } from './ink-preview';
import { LanguageSwitch } from '../language-switch';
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
                  id={`menu-work-${a.slug}`}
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
        <InkPreview preview={preview} active={active} imageFailed={imageFailed} onSelect={onSelect}/>
      </div>
      <footer className="menu-footer">
        <div>
          <button type="button" className="text-link" aria-pressed={music.enabled} onClick={music.toggle}>
            {music.enabled ? t('Music on', 'الموسيقى مفعّلة') : t('Music off', 'الموسيقى متوقفة')}
          </button>
          <LanguageSwitch />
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
