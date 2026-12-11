import { flushSync } from 'react-dom';

export const motionAllowed = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

type Transitioning = Document & {
  startViewTransition?: (update: (() => void) | { update: () => void; types: string[] }) => { finished: Promise<void> };
};

/** Whether a change can travel as a view transition: the browser offers it and motion is welcome. */
export const canMorph = () => !!(document as Transitioning).startViewTransition && motionAllowed();

/**
 * Runs a state change as a view transition, so named elements travel between the two screens. A `type` lets the
 * stylesheet treat that kind of change on its own; browsers that don't know types still run the transition.
 * Resolves once everything has landed (at once when there is no transition), so a next step can wait its turn.
 */
export function morph(change: () => void, type?: string): Promise<void> {
  if (!canMorph()) { change(); return Promise.resolve(); }
  const update = () => flushSync(change);
  const typed = type && typeof ViewTransition !== 'undefined' && 'types' in ViewTransition.prototype;
  const transition = (document as Transitioning).startViewTransition!(typed ? { update, types: [type] } : update);
  return transition.finished.catch(() => undefined);
}
