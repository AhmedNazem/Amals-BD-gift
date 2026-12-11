import { describe, expect, it } from 'vitest';
import { fliesIn } from '../apps/web/src/components/admin/room-flight';

describe('when a chosen painting flies from the sheet to the wall', () => {
  it('flies when it is not hung anywhere yet', () => {
    expect(fliesIn(['a', null, 'c'], 1, 'b')).toBe(true);
    expect(fliesIn(['a', 'x', 'c'], 1, 'b')).toBe(true);
  });
  it('does not fly when it already hangs elsewhere: the swap glide moves it instead', () => {
    expect(fliesIn(['a', 'b', 'c'], 0, 'c')).toBe(false);
  });
  it('does not fly when nothing changes or the position is left empty', () => {
    expect(fliesIn(['a', 'b', null], 1, 'b')).toBe(false);
    expect(fliesIn(['a', 'b', null], 1, null)).toBe(false);
  });
});
