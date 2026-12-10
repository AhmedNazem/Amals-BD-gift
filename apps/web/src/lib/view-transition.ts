import { flushSync } from 'react-dom';

export const motionAllowed = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a state change as a view transition, so named elements travel between the two screens. */
export function morph(change: () => void) {
  const doc = document as Document & { startViewTransition?: (update: () => void) => unknown };
  if (!doc.startViewTransition || !motionAllowed()) return change();
  doc.startViewTransition(() => flushSync(change));
}
