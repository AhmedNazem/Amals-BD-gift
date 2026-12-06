import { expect, it } from 'vitest';
import { tabFromAddress } from '../apps/web/src/components/admin/dashboard-tab';

it('reopens the tab named in the address, and the collection otherwise', () => {
  expect(tabFromAddress('?tab=inbox')).toBe('inbox');
  expect(tabFromAddress('?preview=birthday&tab=settings')).toBe('settings');
  expect(tabFromAddress('?tab=letter')).toBe('letter');
  expect(tabFromAddress('')).toBe('collection');
  expect(tabFromAddress('?tab=nonsense')).toBe('collection');
});
