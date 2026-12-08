'use client';
import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { boundRevealFocus, revealFocusAnchor, revealFocusPoint } from '@amal/shared/reveal-focus';
import type { Draft } from './artwork-draft';
import { RevealFocusNumber } from './reveal-focus-number';

export function RevealFocusControls({draft,setDraft,editing,onToggle,hasImage,onReset,resetKey,onPendingChange}: {
  draft:Draft;setDraft:Dispatch<SetStateAction<Draft>>;editing:boolean;onToggle:()=>void;hasImage:boolean;
  onReset:()=>void;resetKey:number;onPendingChange:(pending:boolean)=>void;
}) {
  const {t}=useTranslation('adminReveal'),anchor=revealFocusAnchor(draft),point=revealFocusPoint(draft);
  const pending=useRef({x:false,y:false}),[hasPending,setHasPending]=useState(false);
  const pendingInput=(axis:'x'|'y',value:boolean)=>{pending.current[axis]=value;const next=pending.current.x||pending.current.y;setHasPending(next);onPendingChange(next);};
  const changeAxis=(axis:'x'|'y',value:number)=>setDraft(current=>{
    const base=revealFocusPoint(current);if(!base)return current;
    const next=boundRevealFocus({...base,[axis]:value});
    return {...current,revealFocus:{...base,[axis]:next[axis]}};
  });
  if(!anchor||!point)return <p className="fine-print reveal-focus-unavailable">{t('focusFixed')}</p>;
  return <section className="reveal-focus-controls" aria-label={t('focusHeading')}>
    <div className="reveal-focus-heading"><span>{t('focusHeading')}</span>
      <button type="button" className="text-link reveal-focus-toggle" disabled={!hasImage} aria-pressed={editing} onClick={onToggle}>
        {t(editing?'focusPreview':'focusChoose')}
      </button>
    </div>
    <div className="field-pair">
      <RevealFocusNumber label={t('focusX')} value={point.x} resetKey={resetKey} onPendingChange={value=>pendingInput('x',value)}
        onChange={x=>changeAxis('x',x)}/>
      <RevealFocusNumber label={t('focusY')} value={point.y} resetKey={resetKey} onPendingChange={value=>pendingInput('y',value)}
        onChange={y=>changeAxis('y',y)}/>
    </div>
    <div className="reveal-focus-footer"><p id="focus-instructions" className="fine-print">{t(editing?'focusEditingHint':'focusHint')}</p>
      <button type="button" className="text-link" disabled={!draft.revealFocus&&!hasPending} onClick={onReset}>{t('focusReset')}</button>
    </div>
  </section>;
}
