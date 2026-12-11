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
