import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from './db.js';
import { parseNoteFile } from './note-sequence.js';
// Loads the private notes file into the database. Prints counts only, never the notes themselves.
const file = path.resolve(process.env.NOTES_FILE || '../../.data/daily-notes.json');
const notes = parseNoteFile(JSON.parse(await readFile(file, 'utf8')));
const delivered = await db.noteDelivery.findMany({ select: { position: true } });
const dropped = delivered.filter((d) => d.position > notes.length).map((d) => d.position);
if (dropped.length) throw new Error(`Notes ${dropped.join(', ')} were already delivered; keep them in the file.`);
await db.$transaction([
  ...notes.map(note=>{
    const data={...note,illustration:note.illustration??null};
    return db.dailyNote.upsert({where:{position:note.position},create:data,update:data});
  }),
  db.dailyNote.deleteMany({ where: { position: { gt: notes.length } } }),
]);
console.log(`Loaded ${notes.length} notes from ${path.basename(file)}. Already delivered: ${delivered.length}.`);
await db.$disconnect();
