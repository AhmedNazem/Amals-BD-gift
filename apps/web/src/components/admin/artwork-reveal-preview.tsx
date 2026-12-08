'use client';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { revealTiming } from '@amal/shared/reveal';
import type { Artwork } from '@amal/shared';
import type { Draft } from './artwork-draft';
import { useLanguage } from '@/lib/i18n';
import { PaperPreview } from '../gallery/paper-preview';

export function ArtworkRevealPreview({ art, draft, setDraft, saving }: {
  art: Artwork | null;
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  saving: boolean;
}) {
  const { t } = useTranslation('adminReveal');
  const { lang } = useLanguage();
  const [replay, setReplay] = useState(0);
  const seconds = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(draft.revealDuration);
  return (
    <section className="artwork-reveal" aria-labelledby="reveal-heading">
      <header>
        <div><p className="eyebrow">{t('eyebrow')}</p><h2 id="reveal-heading">{t('heading')}</h2></div>
        <button type="button" className="text-link" disabled={!art || saving}
          onClick={() => setReplay(current => current + 1)}>
          <RotateCcw size={16} aria-hidden="true" />{t('replay')}
        </button>
      </header>
      <div className="reveal-stage preview-stage">
        {art ? <PaperPreview key={`${art.image.id}-${draft.motif}-${draft.revealDuration}-${replay}`}
          art={art} alt={(lang === 'ar' && art.altAr) || art.alt || t('previewAlt')} />
          : <p className="reveal-empty">{t('empty')}</p>}
      </div>
      <fieldset className="reveal-controls" disabled={saving}>
        <label>{t('shape')}
          <select value={draft.motif}
            onChange={event => setDraft(current => ({ ...current, motif: event.target.value as Draft['motif'] }))}>
            <option value="rose">{t('rose')}</option>
            <option value="leaf">{t('leaf')}</option>
            <option value="music">{t('music')}</option>
          </select>
        </label>
        <label className="reveal-duration">
          <span>{t('duration')}<output>{t('seconds', { count: draft.revealDuration, value: seconds })}</output></span>
          <input type="range" min={revealTiming.min} max={revealTiming.max} step={revealTiming.step}
            value={draft.revealDuration} aria-valuetext={t('seconds', { value: seconds })}
            onChange={event => setDraft(current => ({ ...current, revealDuration: Number(event.target.value) }))} />
        </label>
      </fieldset>
      <p className="fine-print">{t('privacy')}</p>
      <p className="fine-print reveal-motion-note">{t('reducedMotion')}</p>
    </section>
  );
}
