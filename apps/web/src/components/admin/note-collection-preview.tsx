'use client';
import {useEffect,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {request} from './api';
import {NoteEnvelope} from './note-envelope';
import type {DailyNote} from './use-daily-note';
import {useLanguage} from '@/lib/i18n';

export function NoteCollectionPreview(){
  const {t}=useTranslation('adminNotes');
  const initial=useLanguage().lang,[locale,setLocale]=useState(initial);
  const {t:label}=useTranslation('adminNotes',{lng:locale});
  const trigger=useRef<HTMLButtonElement>(null);
  const [allowed,setAllowed]=useState(false);
  useEffect(()=>{
    // Amal's account never sees this on the live site; the server says whether this account may preview.
    const controller=new AbortController();
    request<{available:boolean}>('notes/review/available','GET',undefined,controller.signal).then(r=>setAllowed(r.available)).catch(()=>{});
    return()=>controller.abort();
  },[]);
  const [notes,setNotes]=useState<DailyNote[]>([]),[index,setIndex]=useState(0),[open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(false);
  const close=()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));};
  const load=async()=>{
    if(busy)return;setBusy(true);setError(false);
    try{const result=await request<{notes:DailyNote[]}>('notes/review');if(!result.notes.length)throw new Error('empty');
      setNotes(result.notes);setIndex(0);setOpen(true);
    }catch{setError(true);}finally{setBusy(false);}
  };
  if(!allowed)return null;
  return <section className="note-review-entry">
    <button ref={trigger} type="button" className="button dark" onClick={load} disabled={busy}>{t(busy?'loading':'review')}</button>
    <p className="fine-print">{t('reviewHint')}</p>{error&&<p role="alert">{t('reviewError')}</p>}
    {open&&notes[index]&&<NoteEnvelope key={index} note={notes[index]} initialLocale={locale} onLocaleChange={setLocale} onOpened={()=>{}} onClose={close} navigation={<>
      <button type="button" className="text-link" disabled={index===0} onClick={()=>setIndex(n=>n-1)}>{label('earlier')}</button>
      <bdi dir="ltr">{(index+1).toLocaleString(locale)} / {notes.length.toLocaleString(locale)}</bdi><button type="button" className="text-link" disabled={index===notes.length-1} onClick={()=>setIndex(n=>n+1)}>{label('next')}</button>
    </>}/>}
  </section>;
}
