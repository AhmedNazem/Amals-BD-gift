/** A painting's title on one line, or on two of nearly equal width when one would not fit the plate. */
export function nameplateLines(title: string, measure: (text: string) => number, room: number): string[] {
  const words = title.trim().split(/\s+/);
  const whole = words.join(' ');
  if (words.length < 2 || measure(whole) <= room) return [whole];
  const widest = (lines: string[]) => Math.max(...lines.map(measure));
  return words
    .slice(1)
    .map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
    .reduce((best, next) => (widest(next) < widest(best) ? next : best));
}
