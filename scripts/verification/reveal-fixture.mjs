import { returningArtist } from './returning-artist.mjs';
export async function revealFixture(page, gallery, { firstVisit = false } = {}) {
  if (!firstVisit) await returningArtist(page);
  const state = { saved: null };
  const works = gallery.artworks.map((art, index) => {
    const legacy = { ...art, imageId: art.image.id, status: 'PUBLISHED', revision: 1, hasUnpublishedChanges: false };
    if (index === 0) delete legacy.revealDuration;
    return legacy;
  });
  await page.route('**/api/v1/admin/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/session')) return route.fulfill({ json: { name: 'Artist', email: 'artist@amal.test', emailVerified: true, role: 'artist' } });
    if (route.request().method() === 'PATCH' && path.includes('/artworks/')) {
      state.saved = route.request().postDataJSON();
      const work = works.find(art => path.endsWith('/' + art.id));
      Object.assign(work, state.saved, { revision: work.revision + 1 });
      return route.fulfill({ json: work });
    }
    if (path.endsWith('/artworks')) return route.fulfill({ json: { items: works, total: works.length } });
    if (path.endsWith('/settings')) return route.fulfill({ json: gallery.settings });
    return route.fulfill({ json: { note: null } });
  });
  return state;
}
