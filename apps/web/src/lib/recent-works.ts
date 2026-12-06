import type { Artwork } from '@amal/shared';

/** The newest works first, by when they entered the collection; without a date, the last placed come first. */
export function recentWorks(works: Artwork[], count = 5) {
  return [...works]
    .sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? '') || b.order - a.order)
    .slice(0, count);
}
