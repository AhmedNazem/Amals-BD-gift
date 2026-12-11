'use client';
import { useTranslation } from 'react-i18next';
import { isDefaultRevealStyle, ownRevealStyle, revealAccentIds, revealAccents, revealStyle, type RevealStyle } from '@amal/shared/reveal-style';
import { useLanguage } from '@/lib/i18n';

/**
 * Softness, spread and direction over whichever effect is chosen. For a painting, `inherited` is the exhibition's
 * default: the controls start from it, and only a painting that differs stores a style of its own.
 */
export function RevealStyleControls({ value, onChange, inherited, scope = 'painting' }: {
  value: RevealStyle | null; onChange: (next: RevealStyle | null) => void;
  inherited?: RevealStyle | null; scope?: 'painting' | 'exhibition';
}) {
  const { t } = useTranslation('adminReveal');
  const { lang } = useLanguage();
  const style = revealStyle(value ?? inherited);
  const following = scope === 'painting' && !value && !isDefaultRevealStyle(inherited);
  const percent = (amount: number) => new Intl.NumberFormat(lang, { style: 'percent' }).format(amount);
  const change = (next: RevealStyle) => onChange(ownRevealStyle({ ...style, ...next }, scope === 'painting' ? inherited : null));
  const slider = (key: 'softness' | 'spread') => (
    <label className="reveal-style-slider">
      <span>{t(`style.${key}`)}<output>{percent(style[key])}</output></span>
      <input type="range" min="0" max="1" step="0.05" value={style[key]} aria-valuetext={percent(style[key])}
        onChange={event => change({ [key]: Number(event.target.value) })} />
      <span className="fine-print" aria-hidden="true"><span>{t(`style.${key}Low`)}</span><span>{t(`style.${key}High`)}</span></span>
    </label>
  );
  const resettable = scope === 'painting' ? !!value : !isDefaultRevealStyle(value);
  return (
    <section className="reveal-style-controls" aria-labelledby={`reveal-style-heading-${scope}`}>
      <div className="reveal-focus-heading"><span id={`reveal-style-heading-${scope}`}>{t('style.heading')}</span>
        <button type="button" className="text-link" disabled={!resettable} onClick={() => onChange(null)}>
          {t(scope === 'painting' && !isDefaultRevealStyle(inherited) ? 'style.resetExhibition' : 'style.reset')}
        </button>
      </div>
      {following && <p className="fine-print reveal-style-following">{t('style.following')}</p>}
      {slider('softness')}
      {slider('spread')}
      <div className="reveal-style-direction" role="radiogroup" aria-label={t('style.direction')}>
        {(['out', 'in'] as const).map(direction => (
          <button key={direction} type="button" role="radio" aria-checked={style.direction === direction}
            onClick={() => change({ direction })}>{t(`style.${direction}`)}</button>
        ))}
      </div>
      <div className="reveal-style-accent" role="radiogroup" aria-label={t('style.accent')}>
        <span aria-hidden="true">{t('style.accent')}</span>
        {revealAccentIds.map(accent => (
          <button key={accent} type="button" role="radio" aria-checked={style.accent === accent} aria-label={t(`style.accents.${accent}`)}
            title={t(`style.accents.${accent}`)} data-accent={accent}
            style={accent === 'own' ? undefined : { background: revealAccents[accent] }} onClick={() => change({ accent })} />
        ))}
      </div>
      <p className="fine-print">{t(scope === 'painting' ? 'style.hint' : 'style.exhibitionHint')}</p>
    </section>
  );
}
