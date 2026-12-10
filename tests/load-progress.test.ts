import { expect, it } from 'vitest';
import { progressPercent, watchLoadProgress } from '../apps/web/src/components/gallery/load-progress';

// A stand-in for drei's progress store: three.js updates it while React renders a painting.
function store() {
  let state = { loaded: 0, total: 0 };
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); },
    set(next: { loaded: number; total: number }) { state = next; listeners.forEach((listener) => listener()); },
    listeners,
  };
}

it('keeps the last tenth of the bar for the first frame', () => {
  expect(progressPercent(0, 0)).toBe(0);
  expect(progressPercent(1, 4)).toBe(23);
  expect(progressPercent(4, 4)).toBe(90);
});

it('never reports while a texture is starting to load, only afterwards', () => {
  const progress = store(), reports: number[] = [], later: (() => void)[] = [];
  watchLoadProgress(progress, (value) => reports.push(value), (task) => later.push(task));
  expect(reports).toEqual([0]);
  progress.set({ loaded: 0, total: 2 });
  progress.set({ loaded: 1, total: 2 });
  expect(reports).toEqual([0]);
  later.forEach((task) => task());
  expect(reports).toEqual([0, 45]);
});

it('stops listening and drops a pending report once the room is gone', () => {
  const progress = store(), reports: number[] = [], later: (() => void)[] = [];
  const stop = watchLoadProgress(progress, (value) => reports.push(value), (task) => later.push(task));
  progress.set({ loaded: 1, total: 2 });
  stop();
  later.forEach((task) => task());
  expect(reports).toEqual([0]);
  expect(progress.listeners.size).toBe(0);
});
