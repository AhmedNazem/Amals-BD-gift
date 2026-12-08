import {expect,it} from 'vitest';
import {noteTokens,noteBlocks,paginateNote} from '../apps/web/src/components/admin/note-page-layout';

it('turns pages without dropping words, paragraph breaks or signatures',()=>{
  const tokens=noteTokens(['A quiet beginning.','خطوة صغيرة على مهلچ.'],'A signature',null);
  const pages=paginateNote(tokens,part=>part.length<=3);
  expect(pages.flat()).toEqual(tokens);
  expect(noteBlocks(pages.flat()).map(block=>block.text)).toEqual(['A quiet beginning.','خطوة صغيرة على مهلچ.','A signature']);
});
it('keeps short notes on one page and guarantees progress in tiny layouts',()=>{
  const tokens=noteTokens(['A short message.'],'',null);
  expect(paginateNote(tokens,()=>true)).toHaveLength(1);
  expect(paginateNote(tokens,()=>false).flat()).toEqual(tokens);
});
it('splits oversized unbroken words at grapheme boundaries without changing text',()=>{
  const body='أَ'.repeat(200),tokens=noteTokens([body],'',null);
  expect(tokens.length).toBeGreaterThan(1);
  expect(noteBlocks(tokens)[0].text).toBe(body);
  expect(tokens.every(token=>!token.text.startsWith('َ'))).toBe(true);
});
it('splits even a shorter unbroken word by measured fit, while keeping ordinary words together',()=>{
  const tokens=noteTokens(['x'.repeat(90)],'',null),pages=paginateNote(tokens,part=>part.length<=20);
  expect(pages.every(page=>page.length<=20)).toBe(true);expect(pages.flat()).toEqual(tokens);
  const ordinary=paginateNote(noteTokens(['one two three four'],'',null),part=>part.length<=10);
  expect(ordinary.map(page=>page.map(t=>t.text).join('').trim())).toEqual(['one two','three four']);
});
