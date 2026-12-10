import type Lenis from 'lenis';

let scroller: Lenis | null = null;

/** The smooth scroller registers itself here, so a jump never fights its momentum. */
export const registerPageScroller = (next: Lenis | null) => { scroller = next; };

/** Puts the page at a position at once. */
export function jumpTo(top: number) {
  if (scroller) scroller.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: 'instant' });
}
