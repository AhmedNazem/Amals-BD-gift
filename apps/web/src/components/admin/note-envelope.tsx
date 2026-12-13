'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {useTranslation} from 'react-i18next';
import {X} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';
import { useBirthday } from '@/lib/birthday';
import { NoteLetter } from './note-letter';
import type { DailyNote } from './use-daily-note';

const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The day's note: a sealed envelope that opens, when she taps the seal, into a signed letter. */
export function NoteEnvelope({ note, onOpened, onClose, navigation,initialLocale,onLocaleChange }: {
  note: DailyNote; onOpened: () => void; onClose: () => void;navigation?:ReactNode;initialLocale?:'en'|'ar';onLocaleChange?:(lang:'en'|'ar')=>void;
}) {
  const initial=useLanguage().lang,[lang,setLang]=useState(initialLocale??initial);
  const {t}=useTranslation('adminNotes',{lng:lang});
  const birthday = useBirthday(note.day);
  const [stage, setStage] = useState<'sealed' | 'opening' | 'letter'>(note.openedAt ? 'letter' : 'sealed');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useModalFocus(true, '.note-overlay', onClose);
  useEffect(()=>{if(stage==='letter')document.querySelector<HTMLElement>('.note-overlay .note-reading-title')?.focus({preventScroll:true});},[stage]);
  const open = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    onOpened();
    timer.current = setTimeout(() => setStage('letter'), reducedMotion() ? 0 : 1650);
  };
  return (
    <div className="note-overlay" dir={lang==='ar'?'rtl':'ltr'} lang={lang} data-stage={stage} data-occasion={birthday ? 'birthday' : undefined} role="dialog" aria-modal="true" aria-labelledby="note-title">
      <div className="note-backdrop" aria-hidden="true" />
      <div className="note-modal-tools"><button type="button" className="text-link" onClick={()=>{const next=lang==='ar'?'en':'ar';setLang(next);onLocaleChange?.(next);}}>{t('otherLanguage')}</button>
        <button type="button" className="text-link" onClick={onClose} aria-label={t('close')}><X size={20}/></button></div>
      {navigation&&<div className="note-study-nav">{navigation}</div>}
      {stage === 'letter' ? (
        <NoteLetter note={note} onClose={onClose} locale={lang} study={!!navigation}/>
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
