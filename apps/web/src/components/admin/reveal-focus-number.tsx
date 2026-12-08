'use client';
import { useEffect, useRef, useState } from 'react';
import { revealFocusBounds } from '@amal/shared/reveal-focus';

export function RevealFocusNumber({label,value,onChange,resetKey,onPendingChange}: {
  label:string;value:number;onChange:(value:number)=>void;resetKey:number;onPendingChange:(pending:boolean)=>void;
}) {
  const format=(number:number)=>String(Number((number*100).toFixed(1)));
  const [text,setText]=useState(()=>format(value));
  const notify=useRef(onPendingChange);notify.current=onPendingChange;
  useEffect(()=>{setText(format(value));notify.current(false);},[value,resetKey]);
  useEffect(()=>()=>notify.current(false),[]);
  const percentage=Number(text),valid=!!text.trim()&&Number.isFinite(percentage)&&percentage>=revealFocusBounds.min*100&&percentage<=revealFocusBounds.max*100;
  const commit=()=>{
    if(text===format(value)){notify.current(false);return;}
    if(valid){onChange(percentage/100);notify.current(false);}
  };
  return <label>{label}<input required type="number" inputMode="decimal" dir="ltr" min="5" max="95" step="0.1"
    value={text} onChange={event=>{setText(event.target.value);notify.current(event.target.value!==format(value));}} onBlur={commit}
    aria-invalid={!valid} aria-describedby="focus-instructions"
    onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}}}/></label>;
}
