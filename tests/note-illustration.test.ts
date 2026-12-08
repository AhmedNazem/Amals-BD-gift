import {expect,it} from 'vitest';
import {parseNoteFile} from '../apps/api/src/note-sequence';

it('keeps explicit illustration meaning with each private note',()=>{
  expect(parseNoteFile([{text:'One small step.',textAr:'خطوة صغيرة.',illustration:'steps'}])[0]).toMatchObject({illustration:'steps'});
});
it('rejects unknown scenes and external image references',()=>{
  for(const illustration of ['unknown','https://example.com/image.png','../secret'])
    expect(()=>parseNoteFile([{text:'Hello',illustration}])).toThrow();
});
it('keeps old note files compatible without inventing illustration metadata',()=>{
  expect(parseNoteFile([{text:'Hello'}])[0]).not.toHaveProperty('illustration');
});
