'use client';
import {useId,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {isNoteScene} from '@amal/shared/note-scenes';
import {NoteLandScene} from './note-scenes-land';
import {NoteNightScene} from './note-scenes-night';

export function NoteIllustration({scene,lang}:{scene?:string|null;lang:string}){
  const {t}=useTranslation('adminNotes',{lng:lang}),id=useId(),[replay,setReplay]=useState(0);
  if(!isNoteScene(scene))return null;
  const night=['lantern','tide','constellation'].includes(scene);
  return <button type="button" className="note-illustration" data-scene={scene} onClick={()=>setReplay(n=>n+1)}
    onPointerEnter={event=>{if(event.pointerType==='mouse')setReplay(n=>n+1);}}
    aria-label={t('animateScene',{scene:t(`scenes.${scene}.title`)})}>
    <svg key={replay} viewBox="0 0 320 400" aria-hidden="true" className="note-scene-art">
      <defs>
        <linearGradient id={id+'-sky'} x2="0" y2="1"><stop stopColor={night?'#232940':'#d8b8af'}/><stop offset="1" stopColor={night?'#697084':'#f3e4c9'}/></linearGradient>
        <radialGradient id={id+'-halo'}><stop stopColor="#fae0b0" stopOpacity=".75"/><stop offset="1" stopColor="#f6d19b" stopOpacity="0"/></radialGradient>
        <linearGradient id={id+'-door'} x2="0" y2="1"><stop stopColor="#f7e7be"/><stop offset=".5" stopColor="#dfb87f"/><stop offset="1" stopColor="#ab8270"/></linearGradient>
        <clipPath id={id+'-arch'}><path d="M22 385V151a138 138 0 0 1 276 0v234Z"/></clipPath>
      </defs>
      <g clipPath={`url(#${id}-arch)`}>
        <path d="M0 0h320v400H0Z" fill={`url(#${id}-sky)`}/>
        {night?<NoteNightScene {...{scene,id}}/>:<NoteLandScene {...{scene,id}}/>}
        <path d="M28 386V151a132 132 0 0 1 264 0v235" fill="none" stroke="#fff1d5" strokeOpacity=".3"/>
      </g>
      <path d="M14 389V151a146 146 0 0 1 292 0v238" fill="none" stroke="#bca58d" strokeWidth=".7"/>
      <path d="M70 396h180" stroke="#bca58d" strokeWidth=".7"/>
    </svg>
    <span className="note-scene-caption"><strong>{t(`scenes.${scene}.title`)}</strong><span>{t(`scenes.${scene}.caption`)}</span></span>
    <span className="note-scene-hint">{t('touchScene')}</span>
  </button>;
}
