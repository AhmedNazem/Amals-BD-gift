import { expect, it } from 'vitest';
import { collectionAddress, readCollectionAddress } from '../apps/web/src/components/admin/collection-address';

it('reads which painting is open from the address', () => {
  expect(readCollectionAddress('/admin', '').open).toBeNull();
  expect(readCollectionAddress('/admin/works/new', '').open).toBe('new');
  expect(readCollectionAddress('/admin/works/ck9x2', '').open).toBe('ck9x2');
  expect(readCollectionAddress('/admin/works/a%20b', '').open).toBe('a b');
  expect(readCollectionAddress('/admin/works', '').open).toBeNull();
  expect(readCollectionAddress('/admin/inbox', '').open).toBeNull();
});

it('reads the filter and search from the address, ignoring unknown filters', () => {
  expect(readCollectionAddress('/admin', '?filter=DRAFT&q=rose')).toEqual({ open: null, filter: 'DRAFT', query: 'rose' });
  expect(readCollectionAddress('/admin', '?filter=PUBLISHED')).toMatchObject({ filter: 'PUBLISHED', query: '' });
  expect(readCollectionAddress('/admin', '?filter=secret')).toMatchObject({ filter: 'all' });
  expect(readCollectionAddress('/admin', '')).toMatchObject({ filter: 'all', query: '' });
});

it('writes the list address with only what differs from the plain list', () => {
  expect(collectionAddress({ open: null, filter: 'all', query: '' })).toBe('/admin');
  expect(collectionAddress({ open: null, filter: 'DRAFT', query: '' })).toBe('/admin?filter=DRAFT');
  expect(collectionAddress({ open: null, filter: 'all', query: '  rose ' })).toBe('/admin?q=rose');
  expect(collectionAddress({ open: null, filter: 'DRAFT', query: 'a & b' })).toBe('/admin?filter=DRAFT&q=a+%26+b');
});

it('gives each painting and a new painting their own address', () => {
  expect(collectionAddress({ open: 'new', filter: 'DRAFT', query: 'rose' })).toBe('/admin/works/new');
  expect(collectionAddress({ open: 'ck9x2', filter: 'all', query: '' })).toBe('/admin/works/ck9x2');
  expect(collectionAddress({ open: 'a b', filter: 'all', query: '' })).toBe('/admin/works/a%20b');
});
