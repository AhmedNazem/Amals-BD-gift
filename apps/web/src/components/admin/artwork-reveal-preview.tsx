'use client';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { revealTiming } from '@amal/shared/reveal';
import { boundRevealFocus, revealFocusAnchor, type RevealFocusPoint } from '@amal/shared/reveal-focus';
import type { Artwork } from '@amal/shared';
import type { Draft } from './artwork-draft';
import { useLanguage } from '@/lib/i18n';
import { RevealPresetPicker } from './reveal-preset-picker';
import { RevealFocusStage } from './reveal-focus-stage';
import { RevealFocusControls } from './reveal-focus-controls';
import { RevealStyleControls } from './reveal-style-controls';
import { revealMark } from '../gallery/reveal-presentation';

export function ArtworkRevealPreview({ art, draft, setDraft, saving, onPendingChange, inherited }: {
  art: Artwork | null;
  /** The exhibition's reveal style, which this painting follows until it has its own. */
  inherited?: Artwork['revealStyle'];
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  saving: boolean;
  onPendingChange:(pending:boolean)=>void;
}) {
  const { t } = useTranslation('adminReveal');
  const { lang } = useLanguage();
  const [replay, setReplay] = useState(0);
  const [positioning,setPositioning] = useState(false);
  const [resetKey,setResetKey]=useState(0);
  const editing=positioning&&!!revealFocusAnchor(draft)&&!!art;
  const changeFocus=(point:RevealFocusPoint)=>{setDraft(current=>({...current,revealFocus:boundRevealFocus(point)}));setResetKey(current=>current+1);};
  const resetFocus=()=>{setDraft(current=>({...current,revealFocus:null}));setResetKey(current=>current+1);};
  const finishFocus=()=>{setPositioning(false);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.reveal-focus-toggle')?.focus());};
  const seconds = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(draft.revealDuration);
  return (
    <section className="artwork-reveal" aria-labelledby="reveal-heading">
      <header>
        <div><p className="eyebrow">{t('eyebrow')}</p><h2 id="reveal-heading">{t('heading')}</h2></div>
        <button type="button" className="text-link" disabled={!art || saving}
          onClick={() => {setPositioning(false);setReplay(current => current + 1);}}>
          <RotateCcw size={16} aria-hidden="true" />{t('replay')}
        </button>
      </header>
      <div className="reveal-workbench"><div className="reveal-painting-column"><RevealFocusStage {...{art,editing,saving,replay}} alt={art ? (lang==='ar'&&art.altAr)||art.alt||t('previewAlt') : t('previewAlt')}
        onChange={changeFocus} onReset={resetFocus} onDone={finishFocus}/><p className="fine-print">{t('privacy')}</p><p className="fine-print reveal-motion-note">{t('reducedMotion')}</p></div>
      <fieldset className="reveal-controls" disabled={saving}>
        <RevealPresetPicker {...{ art, draft, setDraft }} onSelect={()=>{setPositioning(false);setResetKey(current=>current+1);}}/>
        <RevealFocusControls {...{draft,setDraft,editing,resetKey,onPendingChange}} hasImage={!!art} onReset={resetFocus}
          onToggle={()=>{setPositioning(current=>!current);setResetKey(current=>current+1);}}/>
        <RevealStyleControls value={draft.revealStyle} inherited={inherited} marked={revealMark(draft)}
          onChange={revealStyle => setDraft(current => ({ ...current, revealStyle }))} />
        <label className="reveal-duration">
          <span>{t('duration')}<output>{t('seconds', { count: draft.revealDuration, value: seconds })}</output></span>
          <input type="range" min={revealTiming.min} max={revealTiming.max} step={revealTiming.step}
            value={draft.revealDuration} aria-valuetext={t('seconds', { value: seconds })}
            onChange={event => setDraft(current => ({ ...current, revealDuration: Number(event.target.value) }))} />
        </label>
      </fieldset></div>
    </section>
  );
}
