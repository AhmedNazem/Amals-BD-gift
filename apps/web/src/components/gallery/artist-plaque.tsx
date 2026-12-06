'use client';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { GallerySettings, Language } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { pick } from '@/lib/locale';

// The plaque on the hall's wall lives in the scene's own React root, so it asks for the card with a page event.
const opening = 'amal:artist-plaque';
export const openArtistPlaque = () => window.dispatchEvent(new Event(opening));
export function plaqueKey(event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  // Keep the hall from also reading Enter as "open the painting she is near".
  event.preventDefault();
  event.stopPropagation();
  openArtistPlaque();
}

/** The wall plaque, brought close: the artist's name, her words and where to find her. */
export function ArtistPlaque({ settings, lang }: { settings: GallerySettings; lang: Language }) {
  const { t } = useTranslation('visitor');
  const card = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const open = () => {
      if (card.current && !card.current.open) card.current.showModal();
    };
    window.addEventListener(opening, open);
    return () => window.removeEventListener(opening, open);
  }, []);
  const close = () => card.current?.close();
  const links = [
    settings.instagram && { href: settings.instagram, label: 'Instagram', away: true },
    settings.email && { href: `mailto:${settings.email}`, label: t('menu.sayHello'), away: false },
    settings.whatsapp && { href: `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`, label: 'WhatsApp', away: true },
  ].filter((link) => !!link);
  return (
    // A click on the dim backdrop lands on the dialog itself and closes it; clicks on the card do not.
    <dialog ref={card} className="artist-plaque" aria-labelledby="artist-plaque-title"
      onClick={(e) => e.target === e.currentTarget && close()}>
      <article>
        <button type="button" className="text-link artist-plaque-close" onClick={close}>{t('nav.close')}</button>
        <span className="artist-plaque-mark" aria-hidden="true">Amal.</span>
        <h2 id="artist-plaque-title">{pick(lang, settings.title, settings.titleAr)}</h2>
        <p>{pick(lang, settings.statement, settings.statementAr)}</p>
        {links.length > 0 && (
          <footer>
            {links.map((link) => (
              <a key={link.href} href={link.href} {...(link.away && { target: '_blank', rel: 'noreferrer' })}>
                {link.label}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </footer>
        )}
      </article>
    </dialog>
  );
}
