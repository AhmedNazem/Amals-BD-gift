import { describe, expect, it } from 'vitest';
import { canApply, isTestAddress, pruneRoom } from '../apps/api/src/launch-reset-rules';

describe('launch reset', () => {
  it('only applies locally, or remotely with the database host typed out', () => {
    const local = 'postgresql://amal:x@127.0.0.1:54329/amal', neon = 'postgresql://u:x@ep-frog.eu.aws.neon.tech/neondb';
    expect(canApply(local, ['--apply'])).toBe(true);
    expect(canApply(local, [])).toBe(false);
    expect(canApply(neon, ['--apply'])).toBe(false);
    expect(canApply(neon, ['--apply', '--confirm=ep-frog.eu.aws.neon.tech'])).toBe(true);
    expect(canApply(neon, ['--apply', '--confirm=other-host'])).toBe(false);
  });

  it('removes paintings from the room plan without moving the others', () => {
    const room = { shape: 'crescent', featured: 'a', entranceSlots: ['a', 'b', null, 'c'] };
    expect(pruneRoom(room, new Set(['a', 'c']))).toEqual({ shape: 'crescent', featured: null, entranceSlots: [null, 'b', null, null] });
    expect(pruneRoom(room, new Set(['z']))).toBe(room);
    expect(pruneRoom(null, new Set(['a']))).toBeNull();
    expect(pruneRoom(['odd'], new Set(['a']))).toEqual(['odd']);
  });

  it('recognises test addresses', () => {
    for (const email of ['artist@amal.test', 'a@example.test', 'x@example.com', 'X@EXAMPLE.ORG']) expect(isTestAddress(email)).toBe(true);
    for (const email of ['amal@gmail.com', 'someone@amal.art', null, '']) expect(isTestAddress(email)).toBe(false);
  });
});
