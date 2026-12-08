'use client';
import { useId, useState, type Dispatch, type SetStateAction, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { getRevealPreset, revealFamilies, revealPresets, revealStencil, revealVersion } from '@amal/shared/reveal-presets';
import type { Artwork } from '@amal/shared';
import type { Draft } from './artwork-draft';

export function RevealPresetPicker({ art, draft, setDraft, onSelect }: {
  art: Artwork | null; draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>; onSelect?:()=>void;
}) {
  const { t } = useTranslation('adminReveal'),name=useId();
  const [family,setFamily]=useState<string>(()=>getRevealPreset(draft.revealPreset,draft.revealVersion)?.family??'classics');
  const value=draft.revealPreset??`classic:${draft.motif}`;
  const selected=draft.revealPreset ? t(`presets.${draft.revealPreset}.name`) : t(draft.motif);
  const select=(id:string)=>{onSelect?.();setDraft(current=>id.startsWith('classic:')
    ? {...current,motif:id.slice(8) as Draft['motif'],revealPreset:null,revealVersion}
    : {...current,revealPreset:id as NonNullable<Draft['revealPreset']>,revealVersion});};
  const options=family==='classics' ? (['rose','leaf','music'] as const).map(motif=>({id:`classic:${motif}`,label:t(motif),stencil:null}))
    : revealPresets.filter(preset=>preset.family===family).map(preset=>({id:preset.id,label:t(`presets.${preset.id}.name`),stencil:revealStencil(preset.id)}));
  const ratio=art ? art.image.width/art.image.height : 1;
  return <div className="reveal-picker">
    <div className="reveal-picker-title"><span>{t('shape')}</span><strong aria-live="polite">{selected}</strong></div>
    <div className="reveal-families" role="group" aria-label={t('familyLabel')}>
      {([...revealFamilies,'classics'] as const).map(group=><button key={group} type="button" data-reveal-family={group}
        aria-pressed={family===group} onClick={()=>setFamily(group)}>{t(group==='classics'?'classics':`families.${group}`)}</button>)}
    </div>
    <div className="reveal-choices" role="radiogroup" aria-label={t('libraryLabel')}>
      {options.map(option=><label className="reveal-choice" key={option.id}>
        <input type="radio" name={name} value={option.id} checked={value===option.id} onChange={()=>select(option.id)}/>
        <span className="reveal-swatch" aria-hidden="true">
          <span style={{'--swatch-ratio':ratio,...(option.stencil?{maskImage:`url("${option.stencil}")`}:{})} as CSSProperties}>
            {art ? <img src={art.image.thumbnail} alt="" loading="lazy"/> : <span className="reveal-swatch-paper"/>}
          </span><span className="reveal-selected-mark">✓</span>
        </span>
        <span>{option.label}</span>
      </label>)}
    </div>
    <p className="reveal-description">{draft.revealPreset?t(`presets.${draft.revealPreset}.description`):t('classicHint')}</p>
    <p className="fine-print reveal-picker-hint">{t('trayHint')}</p>
  </div>;
}
