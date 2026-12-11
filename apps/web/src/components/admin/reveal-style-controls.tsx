'use client';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { isDefaultRevealStyle, revealStyle, revealStyleDefaults, type RevealStyle } from '@amal/shared/reveal-style';
import type { Draft } from './artwork-draft';
import { useLanguage } from '@/lib/i18n';

/** Keeps only what differs from the effect's own look, so an untouched painting saves no style at all. */
function compact(style: Required<RevealStyle>): RevealStyle | null {
  if (isDefaultRevealStyle(style)) return null;
  const kept = Object.entries(style).filter(([key, value]) => value !== revealStyleDefaults[key as keyof RevealStyle]);
  return Object.fromEntries(kept) as RevealStyle;
}

/** Softness, spread and direction over whichever effect she chose; each change replays the preview. */
export function RevealStyleControls({ draft, setDraft }: { draft: Draft; setDraft: Dispatch<SetStateAction<Draft>> }) {
  const { t } = useTranslation('adminReveal');
  const { lang } = useLanguage();
  const style = revealStyle(draft.revealStyle);
  const percent = (value: number) => new Intl.NumberFormat(lang, { style: 'percent' }).format(value);
  const change = (next: RevealStyle) =>
    setDraft(current => ({ ...current, revealStyle: compact({ ...revealStyle(current.revealStyle), ...next }) }));
  const slider = (key: 'softness' | 'spread') => (
    <label className="reveal-style-slider">
      <span>{t(`style.${key}`)}<output>{percent(style[key])}</output></span>
      <input type="range" min="0" max="1" step="0.05" value={style[key]} aria-valuetext={percent(style[key])}
        onChange={event => change({ [key]: Number(event.target.value) })} />
      <span className="fine-print" aria-hidden="true"><span>{t(`style.${key}Low`)}</span><span>{t(`style.${key}High`)}</span></span>
    </label>
  );
  return (
    <section className="reveal-style-controls" aria-labelledby="reveal-style-heading">
      <div className="reveal-focus-heading"><span id="reveal-style-heading">{t('style.heading')}</span>
        <button type="button" className="text-link" disabled={isDefaultRevealStyle(style)}
          onClick={() => setDraft(current => ({ ...current, revealStyle: null }))}>{t('style.reset')}</button>
      </div>
      {slider('softness')}
      {slider('spread')}
      <div className="reveal-style-direction" role="radiogroup" aria-label={t('style.direction')}>
        {(['out', 'in'] as const).map(direction => (
          <button key={direction} type="button" role="radio" aria-checked={style.direction === direction}
            onClick={() => change({ direction })}>{t(`style.${direction}`)}</button>
        ))}
      </div>
      <p className="fine-print">{t('style.hint')}</p>
    </section>
  );
}
