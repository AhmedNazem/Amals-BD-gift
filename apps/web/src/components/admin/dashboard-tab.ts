import type { Tab } from './dashboard-types';

import { dashboardSections } from './dashboard-navigation';

/** The tab named in the address (?tab=inbox), so a reload or a language switch returns to it. */
export function tabFromAddress(search = typeof location === 'undefined' ? '' : location.search): Tab {
  const named = new URLSearchParams(search).get('tab');
  return dashboardSections.some(section => section.id === named) ? (named as Tab) : 'collection';
}

/** Writes the open tab into the address without a navigation; the collection is the plain address. */
export function rememberTab(tab: Tab) {
  const url = new URL(location.href);
  if (tab === 'collection') url.searchParams.delete('tab');
  else url.searchParams.set('tab', tab);
  history.replaceState(history.state, '', url);
}
