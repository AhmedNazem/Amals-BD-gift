import { describe, expect, it } from 'vitest';
import { nextPosition, noteDay, parseNoteFile } from '../apps/api/src/note-sequence';

describe('noteDay', () => {
  it("uses Amal's calendar day, not the server's", () => {
    const lateEvening = new Date('2026-12-05T23:30:00Z');
    expect(noteDay(lateEvening, 'Asia/Baghdad')).toBe('2026-12-06');
    expect(noteDay(lateEvening, 'UTC')).toBe('2026-12-05');
  });
});

describe('nextPosition', () => {
  const notes = [1, 2, 3, 4].map((position) => ({ position, text: position === 3 ? '' : 'Note', textAr: '' }));
  it('starts with the first note', () => {
    expect(nextPosition(notes, [])).toBe(1);
  });
  it('continues after the last delivered note and skips empty slots', () => {
    expect(nextPosition(notes, [1])).toBe(2);
    expect(nextPosition(notes, [1, 2])).toBe(4);
  });
  it('counts a note with only Arabic text', () => {
    expect(nextPosition([{ position: 1, text: ' ', textAr: 'رسالة' }], [])).toBe(1);
  });
  it('has nothing after the last note', () => {
    expect(nextPosition(notes, [1, 2, 4])).toBeNull();
  });
});

describe('parseNoteFile', () => {
  it('numbers notes from 1 and trims them', () => {
    expect(parseNoteFile([{ text: ' Hello ', textAr: ' مرحبا ', signature: 'S' }])).toEqual([
      { position: 1, text: 'Hello', textAr: 'مرحبا', signature: 'S', signatureAr: '' },
    ]);
  });
  it('accepts at most thirty notes', () => {
    const note = { text: 'Hi', textAr: '' };
    expect(parseNoteFile(Array(30).fill(note))).toHaveLength(30);
    expect(() => parseNoteFile(Array(31).fill(note))).toThrow();
  });
  it('rejects a note with neither language', () => {
    expect(() => parseNoteFile([{ text: ' ', textAr: '' }])).toThrow(/note 1/);
  });
});
