'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, ArrowUpRight, X } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { Wordmark } from '../brand';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { InkPreview } from './ink-preview';
import { useSteadyChoice } from './steady-choice';
import { LanguageSwitch } from '../language-switch';
import { EmailLink } from '../email-link';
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
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const [query, setQuery] = useState('');
  // Passing over titles leaves the painting in place; resting on one, or tapping it, brings it up.
  const [active, choice] = useSteadyChoice(artworks[0]);
  const [preview, setPreview] = useState(artworks[0]);
  const [imageFailed, setImageFailed] = useState(false);
  const touchSelection = useRef(false);
  useEffect(() => {
    let stale = false;
    if (!active) return;
    const img = new Image();
    img.src = active?.image.detail || '';
    img.decode().then(() => {
      if (!stale) { setPreview(active); setImageFailed(false); }
    }).catch(() => { if (!stale) setImageFailed(true); });
    return () => { stale = true; };
  }, [active]);
  const filtered = artworks.filter((a) =>
    `${a.title} ${a.titleAr}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section
      className="ink-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t('menu.label')}
    >
      <header className="site-header">
        <Wordmark link={false} />
        <button className="text-link" onClick={onClose}>
          {t('nav.close')}
          <X size={18} />
        </button>
      </header>
      <div className="menu-content">
        <nav className="menu-main-links">
          <button onClick={onCatalog}>
            {t('nav.allWorks')}
            <ArrowUpRight size={20} />
          </button>
          <button onClick={() => onRoom('home')}>{room === 'gallery' ? t('nav.returnToAtelier') : t('nav.atelier')}</button>
          <button onClick={() => onRoom('gallery')}>{t('nav.theGallery')}</button>
        </nav>
        <div className="menu-works">
          <label className="menu-search">
            <Search size={16} />
            <input
              type="search"
              aria-label={t('menu.searchLabel')}
              placeholder={t('menu.searchPlaceholder')}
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
                  onMouseEnter={() => choice.lean(a)}
                  onMouseLeave={choice.cancel}
                  onFocus={() => choice.lean(a)}
                  onPointerDown={(e) => {
                    touchSelection.current = e.pointerType === 'touch';
                  }}
                  onClick={() => {
                    if (touchSelection.current) {
                      choice.choose(a);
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
          {!filtered.length && <p>{t('menu.empty')}</p>}
        </div>
        <InkPreview preview={preview} active={active} imageFailed={imageFailed} onSelect={onSelect}/>
      </div>
      <footer className="menu-footer"><Wordmark link={false} mark="morning" />
        <div>
          <button type="button" className="text-link" aria-pressed={music.enabled} onClick={music.toggle}>
            {music.enabled ? t('gallery.musicOn') : t('gallery.musicOff')}
          </button>
          <LanguageSwitch />
          {settings.instagram ? (
            <a href={settings.instagram} target="_blank" rel="noreferrer">
              Instagram
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <span>Instagram · {t('menu.soon')}</span>
          )}
          {settings.email ? (
            <EmailLink address={settings.email}>
              {t('menu.sayHello')}
              <ArrowUpRight size={13} />
            </EmailLink>
          ) : (
            <span>{t('menu.contactSoon')}</span>
          )}
        </div>
      </footer>
    </section>
  );
}
