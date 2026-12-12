'use client';
import { useMemo, useState } from 'react';
import type { Artwork } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { qrArt, shareLink } from '@/lib/share-card';
import { FullScreenDialog } from './full-screen-dialog';
import { ShareActions } from './share-actions';
import { ShareStamp } from './share-stamp';

/** The painting as a keepsake on cotton paper, with the code that opens its page. */
export default function ShareCard({ art, whatsapp, onClose }: { art: Artwork; whatsapp?: string | null; onClose: () => void }) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const [copies, setCopies] = useState(0);
  const link = useMemo(() => {
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
    return shareLink(canonical, location.origin, lang, art.slug);
  }, [lang, art.slug]);
  const code = useMemo(() => qrArt(link), [link]);
  const title = pick(lang, art.title, art.titleAr);
  const medium = pick(lang, art.medium, art.mediumAr);
  const card = {
    lang, title, link, slug: art.slug, painting: art.image.detail,
    // The size is isolated so that Arabic text around it cannot reorder its numbers.
    meta: [medium, art.dimensions && `⁨${art.dimensions.replace(/ /g, ' ')}⁩`].filter(Boolean).join(' · '),
    by: t('nav.artistName'),
    scan: t('artwork.share.scan'),
  };

  return (
    <FullScreenDialog className="share-dialog" label={title} onClose={onClose}>
      {Array.from({ length: 14 }, (_, i) => <i key={i} className="share-petal" aria-hidden="true" />)}
      <button type="button" className="share-close" onClick={onClose}>{t('nav.close')}</button>
      <div className="share-stage">
        <article className="share-card">
          <span className="share-sprig" aria-hidden="true" />
          <div className="share-mount"><img src={art.image.detail} alt={pick(lang, art.alt, art.altAr)} /></div>
          <h2>{title}</h2>
          <p>{card.meta}</p>
          <div className="share-foot">
            <div className="share-sign"><b>{card.by}</b><small>{card.scan}</small></div>
            <ShareStamp art={code} label={t('artwork.share.code')} />
          </div>
          {copies > 0 && <span key={copies} className="share-seal" aria-hidden="true">{t('artwork.share.copied')}</span>}
        </article>
        <ShareActions card={card} whatsapp={whatsapp} onCopied={() => setCopies((count) => count + 1)} />
      </div>
    </FullScreenDialog>
  );
}
