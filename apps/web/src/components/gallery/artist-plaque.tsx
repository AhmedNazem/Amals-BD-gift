'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { GallerySettings, Language } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { pick } from '@/lib/locale';

// The plaque is a mesh in the hall's 3D scene, which renders apart from the page's React tree: it asks with a page event.
const opening = 'amal:artist-plaque';
export const openArtistPlaque = () => window.dispatchEvent(new Event(opening));
/** The wall plaque, brought close: the artist's name, her words and where to find her. */
export function ArtistPlaque({
  settings,
  lang,
  clearInput,
  onOpenChange,
}: {
  settings: GallerySettings;
  lang: Language;
  clearInput: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation('visitor');
  const card = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const open = () => {
      if (!card.current || card.current.open) return;
      clearInput();
      card.current.showModal();
      onOpenChange(true);
    };
    window.addEventListener(opening, open);
    return () => window.removeEventListener(opening, open);
  }, [clearInput, onOpenChange]);
  const close = () => card.current?.close();
  const links = [
    settings.instagram && { href: settings.instagram, label: 'Instagram', away: true },
    settings.email && { href: `mailto:${settings.email}`, label: t('menu.sayHello'), away: false },
    settings.whatsapp && {
      href: `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`,
      label: 'WhatsApp',
      away: true,
    },
  ].filter((link) => !!link);
  return (
    // A click on the dim backdrop lands on the dialog itself and closes it; clicks on the card do not.
    <dialog
      ref={card}
      className="artist-plaque"
      aria-labelledby="artist-plaque-title"
      onClose={() => onOpenChange(false)}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <article>
        <button type="button" className="text-link artist-plaque-close" onClick={close}>
          {t('nav.close')}
        </button>
        <div className="plaque-pages">
          <div className="plaque-print">
            <Image
              src="/artist-rose-study.webp"
              width={800}
              height={1200}
              unoptimized
              alt={t('gallery.artistStudy')}
            />
          </div>
          <div className="plaque-copy">
            <span className="artist-plaque-mark" dir="ltr" aria-hidden="true">
              Amal.
            </span>
            <h2 id="artist-plaque-title">{pick(lang, settings.title, settings.titleAr)}</h2>
            <div className="plaque-petals" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <p>{pick(lang, settings.statement, settings.statementAr)}</p>
            {links.length > 0 && (
              <footer>
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    {...(link.away && { target: '_blank', rel: 'noreferrer' })}
                  >
                    {link.label}
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </footer>
            )}
          </div>
        </div>
      </article>
    </dialog>
  );
}
