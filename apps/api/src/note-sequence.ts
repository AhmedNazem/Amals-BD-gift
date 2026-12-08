import { z } from 'zod';
import {noteScenes} from '@amal/shared/note-scenes';

export const noteLimit = 30;

/** The calendar day (YYYY-MM-DD) in Amal's time zone; a note belongs to one such day. */
export function noteDay(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Server calendar boundary, including configured zones with daylight-saving changes. */
export function nextNoteRefresh(now:Date,timeZone:string):string{
  const format=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});
  const day=format.format(now);let low=now.getTime(),high=low+48*60*60*1000;
  while(high-low>1000){const mid=Math.floor((low+high)/2);if(format.format(mid)===day)low=mid;else high=mid;}
  return new Date(Math.ceil(high/1000)*1000).toISOString();
}

type Slot = { position: number; text: string; textAr: string };

/** The first written note after the last one delivered; null when none is left. */
export function nextPosition(notes: Slot[], delivered: number[]): number | null {
  const last = Math.max(0, ...delivered);
  const next = notes
    .filter((note) => note.position > last && (note.text.trim() || note.textAr.trim()))
    .sort((a, b) => a.position - b.position)[0];
  return next?.position ?? null;
}

const fileNote = z.object({
  illustration:z.enum(noteScenes).optional(),
  text: z.string().max(6000).default(''),
  textAr: z.string().max(6000).default(''),
  signature: z.string().max(200).default(''),
  signatureAr: z.string().max(200).default(''),
});

/** Validates the private notes file: up to thirty notes, each written in at least one language. */
export function parseNoteFile(data: unknown) {
  const notes = z.array(fileNote).max(noteLimit).parse(data);
  return notes.map((note, index) => {
    const clean = {
      position: index + 1,
      ...(note.illustration?{illustration:note.illustration}:{}),
      text: note.text.trim(),
      textAr: note.textAr.trim(),
      signature: note.signature.trim(),
      signatureAr: note.signatureAr.trim(),
    };
    if (!clean.text && !clean.textAr) throw new Error(`note ${clean.position} has no text in either language`);
    return clean;
  });
}
