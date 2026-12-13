import { db } from './db.js';
import { nextPosition, noteDay } from './note-sequence.js';

/** Amal's time zone decides when a new day (and a new note) begins. */
export const noteTimeZone = process.env.NOTES_TIME_ZONE || 'Asia/Baghdad';
noteDay(new Date(), noteTimeZone); // An unknown time zone stops the API at start, not on her first visit.

type Delivered = { position: number; day: string; openedAt: Date | null; note: { text: string; textAr: string; signature: string; signatureAr: string;illustration?:string|null } };
const view = (d: Delivered) => ({
  position: d.position,
  day: d.day,
  text: d.note.text,
  textAr: d.note.textAr,
  signature: d.note.signature,
  signatureAr: d.note.signatureAr,
  illustration:d.note.illustration??null,
  openedAt: d.openedAt,
});
const today = (now: Date) => db.noteDelivery.findUnique({ where: { day: noteDay(now, noteTimeZone) }, include: { note: true } });

/** Today's note, delivered on her first request of the day; null once every note has been given. */
export async function todaysNote(now = new Date()) {
  const written = await db.dailyNote.findMany({ select: { position: true, text: true, textAr: true } });
  const total = written.filter((n) => n.text.trim() || n.textAr.trim()).length;
  const found = await today(now);
  if (found) return { ...view(found), total };
  const delivered = await db.noteDelivery.findMany({ select: { position: true } });
  const position = nextPosition(written, delivered.map((d) => d.position));
  if (position === null) return null;
  try {
    await db.noteDelivery.create({ data: { position, day: noteDay(now, noteTimeZone) } });
  } catch (error) {
    // Another tab delivered today's note at the same moment: show that one.
    if (!(await today(now))) throw error;
  }
  return { ...view((await today(now))!), total };
}

/** What Amal sees today, for another studio account: reads only, so nothing is delivered or marked opened. */
export async function previewNote(now = new Date()) {
  const written = await db.dailyNote.findMany({ select: { position: true, text: true, textAr: true } });
  const total = written.filter((n) => n.text.trim() || n.textAr.trim()).length;
  const found = await today(now);
  if (found) return { ...view(found), openedAt: null, total, preview: true };
  const delivered = await db.noteDelivery.findMany({ select: { position: true } });
  const position = nextPosition(written, delivered.map((d) => d.position));
  if (position === null) return null;
  const note = await db.dailyNote.findUnique({ where: { position } });
  if (!note) return null;
  return { ...view({ position, day: noteDay(now, noteTimeZone), openedAt: null, note }), total, preview: true };
}

/** Every written note, in order, for another studio account to check. Reads only; never sent to Amal's account. */
export async function previewCollection(now = new Date()) {
  const all = await db.dailyNote.findMany({ orderBy: { position: 'asc' } });
  const written = all.filter((n) => n.text.trim() || n.textAr.trim());
  const day = noteDay(now, noteTimeZone);
  return written.map((note) => ({ ...view({ position: note.position, day, openedAt: null, note }), total: written.length, preview: true }));
}

/** Marks today's envelope as opened, once. */
export async function markOpened(now = new Date(),day=noteDay(now,noteTimeZone)) {
  await db.noteDelivery.updateMany({ where: { day, openedAt: null }, data: { openedAt: now } });
}

/** Every note she has received, oldest first. Notes not yet delivered never leave the server. */
export async function receivedNotes() {
  const all = await db.noteDelivery.findMany({ orderBy: { position: 'asc' }, include: { note: true } });
  return all.map(view);
}
