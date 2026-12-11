import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { steadyChoice } from '../apps/web/src/components/gallery/steady-choice';

describe('steadyChoice', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('settles on a title only after the pointer rests there', () => {
    const set = vi.fn();
    const choice = steadyChoice(set, 180);
    choice.lean('rose');
    vi.advanceTimersByTime(179);
    expect(set).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(set).toHaveBeenCalledWith('rose');
  });

  it('ignores titles passed over on the way to another', () => {
    const set = vi.fn();
    const choice = steadyChoice(set, 180);
    choice.lean('rose');
    vi.advanceTimersByTime(60);
    choice.lean('leaves');
    vi.advanceTimersByTime(60);
    choice.lean('nocturne');
    vi.advanceTimersByTime(180);
    expect(set.mock.calls).toEqual([['nocturne']]);
  });

  it('changes nothing when the pointer leaves before resting', () => {
    const set = vi.fn();
    const choice = steadyChoice(set, 180);
    choice.lean('rose');
    choice.cancel();
    vi.advanceTimersByTime(500);
    expect(set).not.toHaveBeenCalled();
  });

  it('takes a deliberate choice, such as a tap, at once and drops any pending one', () => {
    const set = vi.fn();
    const choice = steadyChoice(set, 180);
    choice.lean('rose');
    choice.choose('leaves');
    vi.advanceTimersByTime(500);
    expect(set.mock.calls).toEqual([['leaves']]);
  });
});
