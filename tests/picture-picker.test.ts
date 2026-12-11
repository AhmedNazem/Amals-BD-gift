import { describe, expect, it } from 'vitest';
import type { AdminArtwork } from '@amal/shared';
import { pickerChoices, placeInSlot } from '../apps/web/src/components/admin/picker-choices';

const work = (id: string, status: 'PUBLISHED' | 'DRAFT', image = true) =>
  ({ id, status, image: image ? { thumbnail: `/t/${id}` } : null }) as unknown as AdminArtwork;

describe('the paintings offered for a wall position', () => {
  const works = [work('d1', 'DRAFT'), work('p1', 'PUBLISHED'), work('none', 'PUBLISHED', false), work('p2', 'PUBLISHED')];
  it('offers published paintings first, then drafts, and skips any without a picture', () => {
    expect(pickerChoices(works, [null, null, null]).map((c) => c.work.id)).toEqual(['p1', 'p2', 'd1']);
  });
  it('says where a painting already hangs', () => {
    const choices = pickerChoices(works, ['p2', null, 'd1']);
    expect(choices.map((c) => c.hungAt)).toEqual([null, 0, 2]);
  });
});

describe('hanging a painting on a wall position', () => {
  it('fills an empty position', () => {
    expect(placeInSlot([null, null, null], 1, 'p1')).toEqual([null, 'p1', null]);
  });
  it('trades places with a painting already hung elsewhere', () => {
    expect(placeInSlot(['a', 'b', 'c'], 0, 'c')).toEqual(['c', 'b', 'a']);
  });
  it('can leave a position empty', () => {
    expect(placeInSlot(['a', 'b', 'c'], 1, null)).toEqual(['a', null, 'c']);
  });
  it('changes nothing when the same painting is chosen again', () => {
    expect(placeInSlot(['a', 'b', null], 1, 'b')).toEqual(['a', 'b', null]);
  });
});
