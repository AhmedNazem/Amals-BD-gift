export function artworkNeighbors<T>(works: T[], index: number): { previous?: T; next?: T } {
  const count = works.length;
  if (count < 2 || index < 0 || index >= count) return {};
  return { previous: works[(index + count - 1) % count], next: works[(index + 1) % count] };
}
