import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {NotFoundException} from '@nestjs/common';
import {parseNoteFile,noteDay} from './note-sequence.js';
import {local} from './config.js';

/** Caller must authorize the artist first. Never records deliveries or changes the live collection. */
export async function reviewNotes(){
  if(!local)throw new NotFoundException();
  const file=process.env.NOTES_REVIEW_FILE||'../../.data/daily-notes-illustrated.draft.json';
  let source:string;
  try{source=await readFile(path.resolve(file),'utf8');}
  catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')throw new NotFoundException('No private note study is available.');throw error;}
  const notes=parseNoteFile(JSON.parse(source));
  const day=noteDay(new Date(),process.env.NOTES_TIME_ZONE||'Asia/Baghdad');
  return notes.map(note=>({...note,total:notes.length,day,openedAt:null}));
}
