let room: string | null = null;

/**
 * The menu's "All works" shows the catalog in place of the 3D room without loading a page. Give it the catalog's
 * own address while it is open, so the language switch, a reload or a shared link lands on the catalog.
 */
export function enterCatalogAddress(catalog: string) {
  room = location.pathname + location.search;
  history.replaceState(history.state, '', catalog);
}

/** Back to the room: its own address again. */
export function leaveCatalogAddress() {
  if (room !== null) history.replaceState(history.state, '', room);
  room = null;
}
