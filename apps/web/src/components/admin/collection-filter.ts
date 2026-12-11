import type { AdminArtwork } from '@amal/shared';

/** How many works the server holds in each status, across the whole collection. */
export type StatusCounts = Partial<Record<string, number>>;
type Searchable = Pick<AdminArtwork, 'status' | 'title' | 'titleAr' | 'medium' | 'mediumAr'>;

export function matchesCollection(work: Searchable, filter: string, query: string) {
  const words = [work.title, work.titleAr, work.medium, work.mediumAr].join(' ').toLocaleLowerCase();
  return (filter === 'all' || work.status === filter) && words.includes(query.trim().toLocaleLowerCase());
}

/** A filter button's number: the whole collection's when the server gave counts, otherwise what is loaded. */
export function filterCount(filter: string, works: Searchable[], total: number, counts: StatusCounts | null) {
  if (filter === 'all') return counts ? total : works.length;
  return counts ? counts[filter] ?? 0 : works.filter(work => work.status === filter).length;
}

/** A search or filter over a partly loaded collection must load the rest, or it would miss works. */
export function needsWholeCollection(filter: string, query: string, loaded: number, total: number) {
  return (filter !== 'all' || !!query.trim()) && loaded < total;
}
