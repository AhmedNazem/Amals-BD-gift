/** Reveal each visible line without splitting joined Arabic glyphs or duplicating selectable text. */
export function writeStatement(paragraph: HTMLParagraphElement, rtl: boolean) {
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  const bounds = paragraph.getBoundingClientRect();
  if (!bounds.height) return;
  const lines = [...new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top - bounds.top)))];
  if (!lines.length) return;
  const origin = rtl ? '100%' : '0%';
  const opposite = rtl ? '0%' : '100%';
  const edge = (top: number, bottom: number, tip: string) =>
    'polygon(' + origin + ' 0,' + opposite + ' 0,' + opposite + ' ' + top + '%,' +
    tip + ' ' + top + '%,' + tip + ' ' + bottom + '%,' + origin + ' ' + bottom + '%)';
  const frames = lines.flatMap((_, i) => {
    const top = i ? lines[i] / bounds.height * 100 : 0;
    const bottom = i + 1 < lines.length ? lines[i + 1] / bounds.height * 100 : 100;
    return [{clipPath: edge(top, bottom, origin)}, {clipPath: edge(top, bottom, opposite)}];
  });
  return paragraph.animate(frames, {duration: Math.min(2200, 700 + lines.length * 260), delay: 1250, fill: 'backwards'});
}
