import { describe, it, expect } from 'vitest';
import { ensureSettings } from '../apps/api/src/ensure-settings';

describe('a fresh database gets its gallery settings on start', () => {
  it('creates the main settings row with its defaults, and never changes an existing one', async () => {
    const calls: unknown[] = [];
    const db = { gallerySettings: { upsert: async (args: unknown) => { calls.push(args); return {}; } } };
    await ensureSettings(db);
    expect(calls).toEqual([{ where: { id: 'main' }, update: {}, create: { id: 'main' } }]);
  });
});
