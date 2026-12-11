import { expect, it } from 'vitest';
import { legacyTabAddress, sectionFromPath, sectionPath } from '../apps/web/src/components/admin/dashboard-sections';

it('gives every section its own address, with the collection at the plain one', () => {
  expect(sectionPath('collection')).toBe('/admin');
  expect(sectionPath('studio')).toBe('/admin/studio');
  expect(sectionPath('letter')).toBe('/admin/letter');
});

it('knows which section an address belongs to', () => {
  expect(sectionFromPath('/admin')).toBe('collection');
  expect(sectionFromPath('/admin/')).toBe('collection');
  expect(sectionFromPath('/admin/settings')).toBe('settings');
  expect(sectionFromPath('/admin/room-preview')).toBeNull();
  // The Enquiries inbox is retired: its address is no longer a section.
  expect(sectionFromPath('/admin/inbox')).toBeNull();
  expect(sectionFromPath('/catalog')).toBeNull();
});

it('forwards an old ?tab= address to its page and keeps the rest of the query', () => {
  expect(legacyTabAddress('?tab=inbox')).toBe('/admin');
  expect(legacyTabAddress('?tab=letter')).toBe('/admin/letter');
  expect(legacyTabAddress('?preview=birthday&tab=settings')).toBe('/admin/settings?preview=birthday');
  expect(legacyTabAddress('?tab=studio&welcome')).toBe('/admin/studio?welcome=');
  expect(legacyTabAddress('?tab=collection')).toBe('/admin');
  expect(legacyTabAddress('?tab=nonsense')).toBe('/admin');
  expect(legacyTabAddress('?welcome')).toBeNull();
  expect(legacyTabAddress('')).toBeNull();
});
