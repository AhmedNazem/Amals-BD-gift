// Timing shared by every Motion animation in the dashboard. The curve is the CSS `--ease`, so Motion and the
// stylesheet animations feel like one hand.
export const ease = [0.16, 1, 0.3, 1] as const;

/** Small things: a picture changing, a tile arriving. */
export const quick = { duration: 0.28, ease };

/** Larger things, and the default for the dashboard: a dialog or notice leaving. */
export const settle = { duration: 0.45, ease };

/**
 * Something opening by its height. The shared curve does nearly all its work in the first fifth, which reads as a
 * pop; a gentler curve lets the eye follow the sheet unfolding.
 */
export const unfold = { duration: 0.5, ease: [0.33, 1, 0.68, 1] as const };

/** Items in a group arrive one after another, but a long group never keeps her waiting. */
export const stagger = (index: number, step = 0.025, cap = 10) => Math.min(index, cap) * step;

/** Leaving is quicker than arriving: once she has decided, the page should be hers again. */
const leave = { duration: 0.22, ease };

/** The soft veil behind a dialog. */
export const veil = {
  initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.3, ease } }, exit: { opacity: 0, transition: leave },
};

/** A dialog rises into place and sinks a little as it goes. */
export const rise = {
  initial: { opacity: 0, y: 18, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.48, ease } },
  exit: { opacity: 0, y: 10, scale: 0.98, transition: leave },
};

/** A notice comes up from below and drops away again. */
export const notice = {
  initial: { opacity: 0, y: 14, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.42, ease } },
  exit: { opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.26, ease } },
};

/** A collection row a filter or search hides: it softens away while the rows below close up. */
export const rowLeave = { opacity: 0, scale: 0.985, filter: 'blur(2px)', transition: { duration: 0.24, ease } };
