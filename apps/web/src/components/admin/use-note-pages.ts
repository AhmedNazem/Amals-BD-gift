'use client';
import {useLayoutEffect,useRef,useState} from 'react';
import {noteBlocks,paginateNote,type NoteToken} from './note-page-layout';

export function useNotePages(tokens:NoteToken[],identity:string){
  const box=useRef<HTMLDivElement>(null),measure=useRef<HTMLDivElement>(null);
  const [pages,setPages]=useState<NoteToken[][]>([tokens]),[index,setIndex]=useState(0);
  useLayoutEffect(()=>{
    const surface=box.current,probe=measure.current;if(!surface||!probe)return;
    let live=true,frame=0;
    const update=()=>{
      if(!live||surface.clientHeight<1||surface.clientWidth<1)return;
      probe.style.width=surface.clientWidth+'px';
      const result=paginateNote(tokens,part=>{
        const fragment=document.createDocumentFragment();
        for(const block of noteBlocks(part)){
          const paragraph=document.createElement('p');paragraph.className='note-'+block.kind;
          paragraph.textContent=block.text;fragment.append(paragraph);
        }
        probe.replaceChildren(fragment);
        return probe.scrollHeight<=surface.clientHeight-2;
      });
      probe.replaceChildren();
      setPages(current=>current.flat()[0]===tokens[0]&&current.map(p=>p.length).join()===result.map(p=>p.length).join()?current:result);
    };
    const schedule=()=>{if(!live)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
    setIndex(0);update();const observer=new ResizeObserver(schedule);observer.observe(surface);
    document.fonts.ready.then(schedule);document.fonts.addEventListener('loadingdone',schedule);
    return()=>{live=false;cancelAnimationFrame(frame);observer.disconnect();document.fonts.removeEventListener('loadingdone',schedule);};
  },[tokens,identity]);
  return {box,measure,pages,index:Math.min(index,pages.length-1),setIndex};
}
