import type {CSSProperties} from 'react';
import {noteBlocks,type NoteToken} from './note-page-layout';

export function NotePageContent({tokens}:{tokens:NoteToken[]}){
  return <div className="note-page-content">{noteBlocks(tokens).map((block,i)=><p key={i}
    className={'note-'+block.kind} style={{'--paragraph':i} as CSSProperties}>{block.text}</p>)}</div>;
}
