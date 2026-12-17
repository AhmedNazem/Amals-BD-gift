'use client';
import {useId,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {isNoteScene,isUniqueNoteScene} from '@amal/shared/note-scenes';
import {NoteLandScene} from './note-scenes-land';
import {NoteNightScene} from './note-scenes-night';
import {NoteStudyArtwork,nightNoteScenes} from './note-study-artwork';

export function NoteIllustration({scene,lang}:{scene?:string|null;lang:string}){
  const {t}=useTranslation('adminNotes',{lng:lang}),id=useId(),[replay,setReplay]=useState(0);
  const [large,expand]=useState(false);
  if(!isNoteScene(scene))return null;
  const night=nightNoteScenes.has(scene);
  return <button type="button" className="note-illustration" data-scene={scene} aria-expanded={large}
    onClick={()=>{expand(v=>!v);setReplay(n=>n+1);}}
    onPointerEnter={event=>{if(event.pointerType==='mouse')setReplay(n=>n+1);}}
    aria-label={t(large?'shrinkScene':'enlargeScene',{scene:t(`scenes.${scene}.title`)})}>
    <svg key={replay} viewBox="0 0 320 400" aria-hidden="true" className="note-scene-art">
      <defs>
        <linearGradient id={id+'-sky'} x2="0" y2="1"><stop stopColor={night?'#232940':'#d8b8af'}/><stop offset="1" stopColor={night?'#697084':'#f3e4c9'}/></linearGradient>
        <radialGradient id={id+'-halo'}><stop stopColor="#fae0b0" stopOpacity=".75"/><stop offset="1" stopColor="#f6d19b" stopOpacity="0"/></radialGradient>
        <linearGradient id={id+'-door'} x2="0" y2="1"><stop stopColor="#f7e7be"/><stop offset=".5" stopColor="#dfb87f"/><stop offset="1" stopColor="#ab8270"/></linearGradient>
        <linearGradient id={id+'-paper'} x2=".3" y2="1"><stop stopColor="#fff3da"/><stop offset="1" stopColor="#dac0a3"/></linearGradient>
        <linearGradient id={id+'-metal'} x2="1" y2=".8"><stop stopColor="#816c72"/><stop offset=".4" stopColor="#e3c99e"/><stop offset=".6" stopColor="#f1dcb4"/><stop offset="1" stopColor="#9b7d72"/></linearGradient>
        <linearGradient id={id+'-glass'} x2="1" y2=".8"><stop stopColor="#e2eee1" stopOpacity=".75"/><stop offset=".5" stopColor="#a2bebd" stopOpacity=".2"/><stop offset="1" stopColor="#deead8" stopOpacity=".6"/></linearGradient>
        <radialGradient id={id+'-petal'} cx=".4" cy=".3"><stop stopColor="#f7d6d0"/><stop offset="1" stopColor="#c38b9e"/></radialGradient>
        <linearGradient id={id+'-wood'} x2=".8" y2="1"><stop stopColor="#aa8271"/><stop offset="1" stopColor="#645464"/></linearGradient>
        <linearGradient id={id+'-water'} x2="0" y2="1"><stop stopColor="#9eafb3"/><stop offset="1" stopColor="#536780"/></linearGradient>
        <radialGradient id={id+'-velvet'} cx=".35" cy=".25"><stop stopColor="#c18a9c"/><stop offset="1" stopColor="#7f4c65"/></radialGradient>
        <clipPath id={id+'-arch'}><path d="M22 385V151a138 138 0 0 1 276 0v234Z"/></clipPath>
      </defs>
      <g clipPath={`url(#${id}-arch)`}>
        <path d="M0 0h320v400H0Z" fill={`url(#${id}-sky)`}/>
        {isUniqueNoteScene(scene)?<NoteStudyArtwork {...{scene,id}}/>:night?<NoteNightScene {...{scene,id}}/>:<NoteLandScene {...{scene,id}}/>}
        <path d="M28 386V151a132 132 0 0 1 264 0v235" fill="none" stroke="#fff1d5" strokeOpacity=".3"/>
      </g>
      <path d="M14 389V151a146 146 0 0 1 292 0v238" fill="none" stroke="#bca58d" strokeWidth=".7"/>
      <path d="M70 396h180" stroke="#bca58d" strokeWidth=".7"/>
    </svg>
  </button>;
}
