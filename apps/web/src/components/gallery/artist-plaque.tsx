'use client';
import { useEffect, useRef } from 'react';
import { SakuraSprig } from './sakura-sprig';
import { PlaquePetals } from './plaque-petals';
import { writeStatement } from './write-statement';
import { ArrowUpRight } from 'lucide-react';
import type { GallerySettings, Language } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { pick } from '@/lib/locale';
import { useBirthday } from '@/lib/birthday';
import { EmailLink } from '../email-link';

// The plaque is a mesh in the hall's 3D scene, which renders apart from the page's React tree: it asks with a page event.
const opening = 'amal:artist-plaque';
type Point = { x: number; y: number };
export const openArtistPlaque = (point?: Point) => window.dispatchEvent(new CustomEvent(opening, { detail: point }));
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
  const birthday = useBirthday();
  const title = lang === 'ar'
    ? settings.titleAr === 'مساحة لأمل' ? 'حيث يُزهر الأمل' : settings.titleAr
    : settings.title === 'A room for Amal' ? 'Where hope blooms' : settings.title;
  const card = useRef<HTMLDialogElement>(null);
  const statement = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const open = (event: Event) => {
      if (!card.current || card.current.open) return;
      clearInput();
      const dialog = card.current;
      delete dialog.dataset.settled;
      dialog.querySelector('.sakura-sprig')?.setAttribute('aria-pressed','false');
      const point = (event as CustomEvent<Point>).detail;
      dialog.style.setProperty('--from-x', point ? point.x - innerWidth / 2 + 'px' : '0px');
      dialog.style.setProperty('--from-y', point ? point.y - innerHeight / 2 + 'px' : '20px');
      dialog.showModal();
      if (statement.current && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        writeStatement(statement.current, lang === 'ar');
      onOpenChange(true);
    };
    window.addEventListener(opening, open);
    return () => window.removeEventListener(opening, open);
  }, [clearInput, onOpenChange, lang]);
  const settle = () => {
    if (!card.current) return;
    card.current.dataset.settled = 'true';
    statement.current?.getAnimations().forEach(animation => animation.cancel());
  };
  const close = () => card.current?.close();
  const links = [
    settings.instagram && { href: settings.instagram, label: 'Instagram', away: true },
    settings.email && { href: 'email', label: t('menu.sayHello'), away: false },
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
      id="about-the-artist"
      className="artist-plaque"
      aria-labelledby="artist-plaque-title"
      onClose={() => { settle(); onOpenChange(false); }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <article onClick={settle}>
        <button type="button" className="text-link artist-plaque-close" onClick={close}>
          {t('nav.close')}
        </button>
        <div className="plaque-pages">
          <div className="plaque-copy">
            <SakuraSprig />
            {birthday && <span className="artist-plaque-greeting">{t('plaque.birthday')}</span>}
            <span className="artist-plaque-mark" aria-hidden="true">{t('nav.artistName')}</span>
            <h2 id="artist-plaque-title">{title}</h2>
            <p ref={statement}>{pick(lang, settings.statement, settings.statementAr)}</p>
            <div className="rose-bed" aria-hidden="true"><div className="plaque-rose" /><b /><b /><b /></div>
            <PlaquePetals />
            {links.length > 0 && (
              <footer>
                {links.map((link) => link.href === 'email' ? (
                  <EmailLink key="email" address={settings.email}>
                    {link.label}
                    <ArrowUpRight size={13} />
                  </EmailLink>
                ) : (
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
