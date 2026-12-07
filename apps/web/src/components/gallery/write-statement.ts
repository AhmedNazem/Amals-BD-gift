/** Lift the complete inscription without cropping Arabic marks or measuring glyphs during the reveal. */
export function writeStatement(paragraph: HTMLParagraphElement, rtl: boolean) {
  return paragraph.animate([
    { opacity: 0, transform: 'translate3d(' + (rtl ? 5 : -5) + 'px,5px,0)' },
    { opacity: 1, transform: 'translate3d(0,0,0)' },
  ], { duration: 820, delay: 880, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
}
