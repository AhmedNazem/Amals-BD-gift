'use client';
import {useId,useState} from 'react';
import {isNoteScene} from '@amal/shared/note-scenes';
import {bouquets,sceneBouquet,type Bouquet} from './bouquet-catalog';
import {FlowerDefs,FlowerHeads} from './bouquet-flowers';
import {BouquetFoliage} from './bouquet-foliage';
import {BouquetVessel} from './bouquet-vessel';

export function BouquetArt({kind}:{kind:Bouquet}){
  const id=useId();
  return <svg className="bouquet-art" aria-hidden="true" viewBox="0 0 420 462" data-bouquet={kind}>
    <FlowerDefs id={id} kind={kind}/>
    <BouquetFoliage id={id} kind={kind}/>
    <FlowerHeads id={id} kind={kind}/>
    <BouquetVessel id={id} kind={kind}/>
  </svg>;
}

export function LetterBouquet({scene,lang,onOpen}:{scene?:string|null;lang:'ar'|'en';onOpen?:()=>void}){
  const [cycle,replay]=useState(0);
  const kind=isNoteScene(scene)?sceneBouquet[scene]:'peony';
  const flower=bouquets[kind];
  const label=lang==='ar'?'أعيدي تفتّح الباقة، '+flower.ar:'Replay the bouquet, '+flower.name;
  return <button type="button" className={'letter-bouquet'+(onOpen?' bloom-entry':'')}
    aria-label={onOpen?(lang==='ar'?'وردة لأمل':'A rose for Amal'):label}
    onClick={onOpen??(()=>replay(n=>n+1))}>
    <BouquetArt key={cycle} kind={kind}/>
    {onOpen&&<span>{lang==='ar'?'وردة لأمل':'A rose for Amal'}</span>}
  </button>;
}
