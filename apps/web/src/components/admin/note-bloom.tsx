'use client';
import {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Mail, RotateCcw, X} from 'lucide-react';
import {previewCollection} from '@/lib/preview-collection';
import {BloomRose} from './bloom-rose';
import {useBloom} from './use-bloom';
import {NotePetals} from './note-petals';

export function NoteBloom({lang,read}:{lang:'en'|'ar';read:()=>void}) {
  const {t} = useTranslation('adminNotes',{lng:lang});
  const {root,phase,reset,press} = useBloom();
  const [photo,setPhoto] = useState<number|null>(null);
  const replayArmed = useRef(false);
  const ready = phase==='open';
  const title = (i:number) => {
    const work = previewCollection.artworks[i];
    return lang==='ar' ? work.titleAr || work.title : work.title;
  };
  return <div className="note-bloom" ref={root} data-phase={phase}>
    <h2 id="note-title">{t('bloom.title')}</h2>
    <div className="bloom-stage">
      <button type="button" className="bloom-grow" data-modal-autofocus
        aria-label={t(ready?'bloom.again':'bloom.hold')} {...(ready?{
          onPointerDown:()=>{replayArmed.current=true;},
          onPointerCancel:()=>{replayArmed.current=false;},
          onClick:e=>{if(e.detail===0 || replayArmed.current){replayArmed.current=false;setPhoto(null);reset();}},
        }:press)}>
        <BloomRose/>
        <span className="bloom-label" aria-live="polite">
          {ready?<RotateCcw size={17}/>:<i aria-hidden="true"/>}
          {t(ready?'bloom.again':phase==='holding'?'bloom.holding':'bloom.hold')}
        </span>
      </button>
      {ready && <>
        <NotePetals/>
        {previewCollection.artworks.slice(0,3).map((art,i)=>
          <button type="button" key={art.slug} className="bloom-print" data-print={i}
            aria-label={photo===i?t('bloom.back'):title(i)} aria-expanded={i===photo}
            hidden={photo!==null && photo!==i} onClick={()=>setPhoto(photo===i?null:i)}>
            <span style={{backgroundImage:`url("${photo===i?art.image.detail:art.image.thumbnail}")`}}/>
            {photo===i && <b>{title(i)} <X size={18}/></b>}
          </button>)}
      </>}
    </div>
    <button className="bloom-read" type="button" onClick={read}><Mail size={17}/>{t('bloom.read')}</button>
  </div>;
}
