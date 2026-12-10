import type { Tab } from './dashboard-types';

// Kept free of the menu's icons, so the site's proxy can use these rules too.
const sections = ['collection', 'inbox', 'settings', 'studio', 'letter'] as const satisfies readonly Tab[];
const known = (value: string | null): value is Tab => sections.some((section) => section === value);

/** Each section is its own page; the collection is the plain address. Paths come without the language. */
export const sectionPath = (tab: Tab) => (tab === 'collection' ? '/admin' : `/admin/${tab}`);

/** The section an address (without the language) belongs to, or null for any other page. */
export function sectionFromPath(path: string): Tab | null {
  const [, admin, name = 'collection', ...rest] = path.replace(/\/+$/, '').split('/');
  return admin === 'admin' && rest.length === 0 && known(name) ? name : null;
}

/** Sections used to live at /admin?tab=…; old links and bookmarks land on the page now. Null when there is no tab. */
export function legacyTabAddress(search: string): string | null {
  const query = new URLSearchParams(search);
  if (!query.has('tab')) return null;
  const tab = query.get('tab');
  query.delete('tab');
  const rest = query.toString();
  return sectionPath(known(tab) ? tab : 'collection') + (rest ? `?${rest}` : '');
}
