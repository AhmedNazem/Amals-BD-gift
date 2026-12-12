import { describe, it, expect } from 'vitest';
import { cardScale } from '../apps/web/src/lib/share-card-image';
import { setSharing, sharingNow, onSharing } from '../apps/web/src/lib/share-open';

describe('the share card stays light on phones', () => {
  it('draws the picture at full print size with a mouse, and at half on a touch screen', () => {
    expect(cardScale(false)).toBe(2);
    expect(cardScale(true)).toBe(1);
  });
  it('tells the 3D room when a card is open, so it can stop drawing behind it', () => {
    const seen: boolean[] = [];
    const stop = onSharing(() => seen.push(sharingNow()));
    expect(sharingNow()).toBe(false);
    setSharing(true);
    setSharing(true);
    setSharing(false);
    stop();
    setSharing(true);
    expect(seen).toEqual([true, false]);
    setSharing(false);
  });
});
