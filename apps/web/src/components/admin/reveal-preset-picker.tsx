'use client';
import { useState, type Dispatch, type SetStateAction, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { revealFamilies, revealPresets, revealStencil, revealVersion, type RevealFamily } from '@amal/shared/reveal-presets';
import type { Artwork } from '@amal/shared';
import type { Draft } from './artwork-draft';

export function RevealPresetPicker({ art, draft, setDraft, onSelect }: {
  art: Artwork | null; draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>; onSelect?:()=>void;
}) {
  const { t } = useTranslation('adminReveal');
  const [family, setFamily] = useState<RevealFamily | 'all'>('all');
  const select = (value: string) => { onSelect?.(); setDraft(current => value.startsWith('classic:')
    ? { ...current, motif: value.slice(8) as Draft['motif'], revealPreset: null, revealVersion }
    : { ...current, revealPreset: value as NonNullable<Draft['revealPreset']>, revealVersion }); };
  const options = family === 'all' ? revealPresets : revealPresets.filter(preset => preset.family === family);
  const ratio = art ? art.image.width / art.image.height : 1;
  return <div className="reveal-picker">
    <label>{t('shape')}
      <select value={draft.revealPreset ?? `classic:${draft.motif}`} onChange={event => select(event.target.value)}>
        <optgroup label={t('classics')}>
          <option value="classic:rose">{t('rose')}</option><option value="classic:leaf">{t('leaf')}</option><option value="classic:music">{t('music')}</option>
        </optgroup>
        {revealFamilies.map(group => <optgroup key={group} label={t(`families.${group}`)}>
          {revealPresets.filter(preset => preset.family === group).map(preset => <option key={preset.id} value={preset.id}>{t(`presets.${preset.id}.name`)}</option>)}
        </optgroup>)}
      </select>
    </label>
    {draft.revealPreset && <p className="reveal-description">{t(`presets.${draft.revealPreset}.description`)}</p>}
    <details className="reveal-library">
      <summary>{t('browse')}</summary>
      <div className="reveal-families" role="group" aria-label={t('familyLabel')}>
        {(['all', ...revealFamilies] as const).map(group => <button key={group} type="button" aria-pressed={family === group}
          onClick={() => setFamily(group)}>{t(group === 'all' ? 'all' : `families.${group}`)}</button>)}
      </div>
      <div className="reveal-choices" role="group" aria-label={t('libraryLabel')}>
        {options.map(preset => <button key={preset.id} type="button" className="reveal-choice" aria-pressed={draft.revealPreset === preset.id}
          onClick={() => select(preset.id)} aria-label={t(`presets.${preset.id}.name`)} title={t(`presets.${preset.id}.description`)}>
          <span className="reveal-swatch" aria-hidden="true">
            <span style={{ '--swatch-ratio': ratio, maskImage: `url("${revealStencil(preset.id)}")` } as CSSProperties}>
              {art ? <img src={art.image.thumbnail} alt="" loading="lazy" /> : <span className="reveal-swatch-paper" />}
            </span>
          </span>
          <span>{t(`presets.${preset.id}.name`)}</span>
        </button>)}
      </div>
      <p className="fine-print">{t('previewHint')}</p>
    </details>
  </div>;
}
