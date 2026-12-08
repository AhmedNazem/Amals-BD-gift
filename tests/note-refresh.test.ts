import {expect,it} from 'vitest';
import {nextNoteRefresh} from '../apps/api/src/note-sequence';

it('refreshes at Baghdad midnight while the artist remains signed in',()=>{
  const now=new Date('2026-12-08T20:59:55Z');
  const next=new Date(nextNoteRefresh(now,'Asia/Baghdad')).getTime();
  expect(next).toBeGreaterThanOrEqual(Date.parse('2026-12-08T21:00:00Z'));
  expect(next).toBeLessThanOrEqual(Date.parse('2026-12-08T21:00:01Z'));
});
it('follows the configured day including a daylight-saving change',()=>{
  const next=new Date(nextNoteRefresh(new Date('2026-11-01T04:01:00Z'),'America/New_York'));
  expect(next.getTime()).toBeGreaterThanOrEqual(Date.parse('2026-11-02T05:00:00Z'));
  expect(next.getTime()).toBeLessThanOrEqual(Date.parse('2026-11-02T05:00:01Z'));
});
