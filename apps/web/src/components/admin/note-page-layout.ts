export type NoteToken={text:string;paragraph:number;kind:'body'|'signature'|'invitation'};
export type NoteBlock=Pick<NoteToken,'text'|'kind'>;

/** Preserve spacing and paragraph identity, including Arabic combining marks. */
export function noteTokens(paragraphs:string[],signature:string,invitation:string|null):NoteToken[]{
  const blocks:NoteBlock[]=[...paragraphs.map(text=>({text,kind:'body' as const})),
    ...(signature?[{text:signature,kind:'signature' as const}]:[]),...(invitation?[{text:invitation,kind:'invitation' as const}]:[])];
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  return blocks.flatMap((block,paragraph)=>{
    const glyphs=segmenter?Array.from(segmenter.segment(block.text),part=>part.segment):block.text.match(/\P{M}\p{M}*|\p{M}+/gu)??[block.text];
    return glyphs.map(text=>({...block,paragraph,text}));
  });
}
export function noteBlocks(tokens:NoteToken[]):NoteBlock[]{
  const blocks:(NoteBlock&{paragraph:number})[]=[];
  for(const token of tokens){
    const last=blocks.at(-1);
    if(last?.paragraph===token.paragraph)last.text+=token.text;
    else blocks.push({...token});
  }
  return blocks.map(({text,kind})=>({text:text.trimEnd(),kind}));
}
/** The fitting function measures the actual font and available reading area. */
export function paginateNote(tokens:NoteToken[],fits:(part:NoteToken[])=>boolean):NoteToken[][]{
  if(!tokens.length)return [[]];
  const pages:NoteToken[][]=[];
  for(let start=0;start<tokens.length;){
    let low=start+1,high=tokens.length,best=start+1;
    while(low<=high){const end=Math.floor((low+high)/2);
      if(fits(tokens.slice(start,end))){best=end;low=end+1;}else high=end-1;
    }
    if(best<tokens.length&&tokens[best-1].paragraph===tokens[best].paragraph&&!/\s/u.test(tokens[best-1].text)){
      let boundary=best;
      while(boundary>start&&tokens[boundary-1].paragraph===tokens[best].paragraph&&!/\s/u.test(tokens[boundary-1].text))boundary--;
      if(boundary>start)best=boundary;
    }
    pages.push(tokens.slice(start,best));start=best;
  }
  return pages;
}
