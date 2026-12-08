import {expect,it} from 'vitest';
import {uniqueNoteScenes,noteScenes,isNoteScene} from '@amal/shared/note-scenes';
import {parseNoteFile} from '../apps/api/src/note-sequence';

it('offers thirty unique message illustrations and preserves the six earlier IDs',()=>{
  expect(uniqueNoteScenes).toHaveLength(30);expect(new Set(uniqueNoteScenes).size).toBe(30);
  expect(noteScenes).toHaveLength(36);
  for(const id of ['dawn','lantern','steps','shelter','tide','constellation'])expect(isNoteScene(id)).toBe(true);
});
it('stores each scene explicitly instead of deriving it from a message position',()=>{
  const notes=parseNoteFile(uniqueNoteScenes.map(illustration=>({text:'A private message.',illustration})));
  expect(notes.map(note=>note.illustration)).toEqual(uniqueNoteScenes);
});
