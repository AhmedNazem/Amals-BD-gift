'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {AdminRequestError, request } from './api';
import {observeDailyNotes,noteIdentity} from './observe-daily-notes';

export type DailyNote = {
  illustration?:string|null;
  position: number;
  total?: number;
  day: string;
  text: string;
  textAr: string;
  signature: string;
  signatureAr: string;
  openedAt: string | null;
  /** Another studio account sees Amal's note for today without receiving or opening it. */
  preview?: boolean;
};

/** Refreshes for the signed-in artist, including returning to a tab or crossing midnight. */
export function useDailyNote(account:string|null,allowAutoOpen=true,onAuthLost?:()=>void) {
  const [note,setNote]=useState<DailyNote|null>(null),[open,setOpenState]=useState(false);
  const current=useRef<DailyNote|null>(null),isOpen=useRef(false),allowed=useRef(allowAutoOpen);
  const pending=useRef<{note:DailyNote|null}|null>(null),waiting=useRef(false);
  const expired=useRef(onAuthLost);expired.current=onAuthLost;
  allowed.current=allowAutoOpen;
  const setOpen=useCallback((value:boolean)=>{
    isOpen.current=value;setOpenState(value);
    if(value)waiting.current=false;
    if(!value&&pending.current){current.current=pending.current.note;setNote(current.current);waiting.current=!!current.current&&!current.current.openedAt;pending.current=null;}
  },[]);
  useEffect(()=>{
    current.current=null;pending.current=null;waiting.current=false;setNote(null);setOpen(false);
    if(!account)return;
    return observeDailyNotes(signal=>request<{note:DailyNote|null;refreshAt?:string;refreshAfterMs?:number}>('notes/today','GET',undefined,signal).catch(error=>{
      if(!signal.aborted&&error instanceof AdminRequestError&&[401,403].includes(error.status)){
        current.current=null;pending.current=null;waiting.current=false;setNote(null);setOpen(false);expired.current?.();
      }
      throw error;
    }),incoming=>{
      if(isOpen.current&&noteIdentity(incoming)!==noteIdentity(current.current)){pending.current={note:incoming};return;}
      const next=incoming&&noteIdentity(incoming)===noteIdentity(current.current)&&current.current?.openedAt
        ? {...incoming,openedAt:current.current.openedAt}:incoming;
      current.current=next;setNote(next);if(!next||next.openedAt)waiting.current=false;
    },()=>{
      if(isOpen.current)return;
      if(allowed.current){setOpen(true);waiting.current=false;}else waiting.current=true;
    });
  },[account,setOpen]);
  useEffect(()=>{
    if(!allowAutoOpen||open||!waiting.current||!note||note.openedAt)return;
    const timer=setTimeout(()=>{waiting.current=false;setOpen(true);},350);
    return()=>clearTimeout(timer);
  },[allowAutoOpen,open,note,setOpen]);
  const markOpened=useCallback(()=>{
    const active=current.current;if(!active||active.openedAt)return;
    current.current={...active,openedAt:new Date().toISOString()};setNote(current.current);
    request('notes/today/opened','POST',{day:active.day}).catch(()=>{});
  },[]);
  return {note,open,setOpen,markOpened};
}

export const noteText = (note: DailyNote, lang: string) => ({
  body: lang === 'ar' ? note.textAr || note.text : note.text || note.textAr,
  signature: lang === 'ar' ? note.signatureAr || note.signature : note.signature || note.signatureAr,
});
