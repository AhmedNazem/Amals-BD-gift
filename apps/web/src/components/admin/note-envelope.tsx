'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {useTranslation} from 'react-i18next';
import {X} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';
import { useBirthday } from '@/lib/birthday';
import { NoteBloom } from './note-bloom';
import { NoteLetter } from './note-letter';
import type { DailyNote } from './use-daily-note';
import { prefersReducedMotion } from './use-bloom';

/** The day's note: a sealed envelope that opens, when she taps the seal, into a signed letter. */
export function NoteEnvelope({ note, onOpened, onClose, keepsake=false, navigation,initialLocale,onLocaleChange }: {
  note: DailyNote; keepsake?:boolean; onOpened: () => void; onClose: () => void;navigation?:ReactNode;initialLocale?:'en'|'ar';onLocaleChange?:(lang:'en'|'ar')=>void;
}) {
  const initial=useLanguage().lang,[lang,setLang]=useState(initialLocale??initial);
  const {t}=useTranslation('adminNotes',{lng:lang});
  const birthday = useBirthday(note.day);
  const [stage, setStage] = useState<'sealed' | 'opening' | 'bloom' | 'letter'>(keepsake ? 'bloom' : note.openedAt ? 'letter' : 'sealed');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useModalFocus(true, '.note-overlay', onClose);
  useEffect(()=>{
    // The focus trap must record the opener before the flower or letter takes focus.
    if(stage==='bloom' || stage==='letter')
      document.querySelector<HTMLElement>('.note-overlay [data-modal-autofocus]')?.focus({preventScroll:true});
  },[stage]);
  const read = () => {
    if(!keepsake && !navigation && !note.preview) onOpened();
    setStage('letter');
  };
  const open = () => {
    if (stage !== 'sealed') return;
    if(prefersReducedMotion()) return read();
    setStage('opening');
    timer.current = setTimeout(() => setStage('bloom'), 1500);
  };
  return (
    <div className="note-overlay" dir={lang==='ar'?'rtl':'ltr'} lang={lang} data-stage={stage} data-occasion={birthday ? 'birthday' : undefined} role="dialog" aria-modal="true" aria-labelledby="note-title">
      <div className="note-backdrop" aria-hidden="true" />
      <div className="note-modal-tools"><button type="button" className="text-link" onClick={()=>{const next=lang==='ar'?'en':'ar';setLang(next);onLocaleChange?.(next);}}>{t('otherLanguage')}</button>
        <button type="button" className="text-link" onClick={onClose} aria-label={t('close')}><X size={20}/></button></div>
      {navigation&&<div className="note-study-nav">{navigation}</div>}
      {stage === 'bloom' ? <NoteBloom lang={lang} read={read}/> : stage === 'letter' ? (
        <NoteLetter note={note} onClose={onClose} locale={lang} study={!!navigation} keepsake={keepsake}/>
      ) : (
        <div className="note-arrival">
          <p className="note-kicker" id="note-title">
            {birthday
              ? t('birthdayArrived') : t('arrived')}
          </p>
          {note.preview&&<p className="note-preview-badge">{t('previewOnly')}</p>}
          <div className="note-envelope">
            <div className="envelope-back" aria-hidden="true" />
            <div className="envelope-paper" aria-hidden="true" />
            <div className="envelope-pocket" aria-hidden="true" />
            <div className="envelope-flap" aria-hidden="true" />
            <button className="envelope-seal" data-modal-autofocus onClick={open} aria-label={t('open')}>
              <span aria-hidden="true">A</span>
            </button>
          </div>
          <p className="note-hint" aria-hidden={stage !== 'sealed'}>
            {t('hint')}
          </p>
          <button className="text-link note-later" onClick={onClose} disabled={stage !== 'sealed'}>
            {t('later')}
          </button>
        </div>
      )}
    </div>
  );
}
