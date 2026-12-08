'use client';
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Artwork } from '@amal/shared';
import { boundRevealFocus, revealFocusPoint, type RevealFocusPoint } from '@amal/shared/reveal-focus';
import { PaperPreview } from '../gallery/paper-preview';
import { revealPreviewKey } from '../gallery/reveal-presentation';

export function RevealFocusStage({ art, alt, editing, saving, replay, onChange, onReset, onDone }: {
  art:Artwork|null; alt:string; editing:boolean; saving:boolean; replay:number;
  onChange:(point:RevealFocusPoint)=>void; onReset:()=>void; onDone:()=>void;
}) {
  const {t}=useTranslation('adminReveal');
  const stage=useRef<HTMLDivElement>(null),surface=useRef<HTMLButtonElement>(null);
  const [bounds,setBounds]=useState<CSSProperties|null>(null);
  const point=art ? revealFocusPoint(art) : null;
  useLayoutEffect(()=>{
    const container=stage.current;if(!container||!art)return;
    const measure=()=>{
      const svg=container.querySelector('.paper-preview');if(!svg)return;
      const image=svg.getBoundingClientRect(),box=container.getBoundingClientRect();
      setBounds({left:image.left-box.left-container.clientLeft,top:image.top-box.top-container.clientTop,width:image.width,height:image.height});
    };
    measure();const observer=new ResizeObserver(measure);observer.observe(container);
    return()=>observer.disconnect();
  },[art?.image.width,art?.image.height,art?.image.id]);
  useLayoutEffect(()=>{if(editing)surface.current?.focus();},[editing]);
  const choose=(event:MouseEvent<HTMLButtonElement>)=>{
    if(saving||event.button!==0||event.detail===0||!editing)return;
    const box=event.currentTarget.getBoundingClientRect();
    onChange(boundRevealFocus({x:(event.clientX-box.left)/box.width,y:(event.clientY-box.top)/box.height}));
  };
  const move=(event:KeyboardEvent<HTMLButtonElement>)=>{
    if(saving||!point)return;
    const step=event.shiftKey ? .1 : .01;
    const directions:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(directions[event.key]){
      event.preventDefault();const [x,y]=directions[event.key];onChange(boundRevealFocus({x:point.x+x,y:point.y+y}));
    }else if(event.key==='Home'){event.preventDefault();onReset();}
    else if(event.key==='Escape'){event.preventDefault();onDone();}
  };
  const current=point ? t('focusPosition',{x:Math.round(point.x*100),y:Math.round(point.y*100)}) : '';
  return <div ref={stage} className="reveal-stage preview-stage" data-focus-editing={editing}>
    {art ? <PaperPreview key={editing ? `position:${art.image.id}` : `${revealPreviewKey(art)}-${replay}`} art={art} alt={alt} still={editing}/>
      : <p className="reveal-empty">{t('empty')}</p>}
    {art&&editing&&point&&bounds&&<button ref={surface} type="button" className="reveal-focus-surface" style={bounds}
      disabled={saving} onClick={choose} onKeyDown={move} aria-label={`${t('focusSurface')}. ${current}`} aria-describedby="focus-instructions">
      <span className="reveal-focus-marker" style={{left:`${point.x*100}%`,top:`${point.y*100}%`}} aria-hidden="true"/>
    </button>}
  </div>;
}
