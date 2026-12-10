'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cardFileName } from '@/lib/share-card';
import { drawShareCard, type CardText } from '@/lib/share-card-image';

type Props = { card: CardText & { slug: string }; onCopied: () => void };

/** Send, copy the link, and save the card as a picture. */
export function ShareActions({ card, onCopied }: Props) {
  const { t } = useTranslation('visitor');
  const [saved, setSaved] = useState<{ file: File; url: string } | null>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [failed, setFailed] = useState(false);
  const { slug, link, lang } = card;

  // Drawn as soon as the card opens: a phone only opens its share menu straight from the tap.
  useEffect(() => {
    let url = '', gone = false;
    drawShareCard(card).then((blob) => {
      if (gone) return;
      url = URL.createObjectURL(blob);
      setSaved({ file: new File([blob], cardFileName(slug), { type: blob.type }), url });
    }).catch(() => setFailed(true));
    return () => { gone = true; URL.revokeObjectURL(url); };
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
      {native ? (
        <button type="button" className="share-main" onClick={send}>{t('artwork.share.send')}</button>
      ) : (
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
