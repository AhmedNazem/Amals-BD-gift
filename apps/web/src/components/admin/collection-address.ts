/** What the collection's address says: which painting is open ('new' for a new one), and how the list is narrowed. */
export type CollectionView = { open: string | null; filter: string; query: string };

const filters = ['all', 'PUBLISHED', 'DRAFT'];

/** Reads an address without its language: /admin?filter=DRAFT&q=rose, /admin/works/new or /admin/works/<id>. */
export function readCollectionAddress(path: string, search: string): CollectionView {
  const params = new URLSearchParams(search);
  const filter = params.get('filter') ?? 'all';
  const [, admin, works, id, ...rest] = path.replace(/\/+$/, '').split('/');
  const open = admin === 'admin' && works === 'works' && id && !rest.length ? decodeURIComponent(id) : null;
  return { open, filter: filters.includes(filter) ? filter : 'all', query: params.get('q') ?? '' };
}

/** The address for a view. A painting's address stands alone; the list keeps only a filter or search she chose. */
export function collectionAddress({ open, filter, query }: CollectionView): string {
  if (open) return `/admin/works/${encodeURIComponent(open)}`;
  const params = new URLSearchParams();
  if (filter !== 'all') params.set('filter', filter);
  if (query.trim()) params.set('q', query.trim());
  const search = params.toString();
  return search ? `/admin?${search}` : '/admin';
}
