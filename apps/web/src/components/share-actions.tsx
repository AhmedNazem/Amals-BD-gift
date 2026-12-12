'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cardFileName } from '@/lib/share-card';
import { cardScale, drawShareCard, type CardText } from '@/lib/share-card-image';

type Props = { card: CardText & { slug: string }; whatsapp?: string | null; onCopied: () => void };

/** Send, copy the link, and save the card as a picture. */
export function ShareActions({ card, whatsapp, onCopied }: Props) {
  const { t } = useTranslation('visitor');
  const [saved, setSaved] = useState<{ file: File; url: string } | null>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [failed, setFailed] = useState(false);
  const { slug, link, lang } = card;

  // Drawn ahead of the tap (a phone only opens its share menu straight from it), but only once the card has
  // settled: drawing it during the opening animation froze phones for a second. Until then Send shares the link.
  useEffect(() => {
    let url = '', gone = false;
    const touch = matchMedia('(pointer: coarse)').matches;
    const wait = setTimeout(() => {
      drawShareCard(card, cardScale(touch)).then((blob) => {
        if (gone) return;
        url = URL.createObjectURL(blob);
        setSaved({ file: new File([blob], cardFileName(slug), { type: blob.type }), url });
      }).catch(() => setFailed(true));
    }, 1600);
    return () => { gone = true; clearTimeout(wait); URL.revokeObjectURL(url); };
    // The card's words follow from its painting and language, so those two are enough to redraw it.
  }, [slug, lang]);

  const native = typeof navigator.share === 'function';
  const send = () => {
    const withPicture = saved && { files: [saved.file], text: `${card.title}\n${link}` };
    const data = withPicture && navigator.canShare?.(withPicture) ? withPicture : { title: card.title, url: link };
    navigator.share(data).catch(() => {});
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState('copied');
      onCopied();
    } catch {
      setState('manual');
    }
  };

  return (
    <div className="share-actions">
      {/* Without a share menu, WhatsApp is offered only once the artist has put her number in Gallery details. */}
      {native ? (
        <button type="button" className="share-main" onClick={send}>{t('artwork.share.send')}</button>
      ) : whatsapp && (
        <a className="share-main" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${card.title}\n${link}`)}`}>
          {t('artwork.share.whatsapp')}
        </a>
      )}
      <button type="button" onClick={copy}>{t('artwork.share.copy')}</button>
      {saved ? (
        <a href={saved.url} download={saved.file.name}>{t('artwork.share.save')}</a>
      ) : (
        <button type="button" disabled>{t(failed ? 'artwork.share.failed' : 'artwork.share.preparing')}</button>
      )}
      <p role="status" className={state === 'manual' ? 'share-manual' : 'share-said'}>
        {state === 'copied' && t('artwork.share.copied')}
        {state === 'manual' && <>{t('artwork.share.manual')} <bdi>{link}</bdi></>}
      </p>
    </div>
  );
}
