import { describe, expect, it } from 'vitest';
import { filterCount, matchesCollection, needsWholeCollection } from '../apps/web/src/components/admin/collection-filter';

const work = (status: string, title: string, titleAr = '', medium = '') => ({ status, title, titleAr, medium, mediumAr: '' }) as never;

describe('collection filtering', () => {
  it('matches English or Arabic titles and media, ignoring case and spaces around the query', () => {
    expect(matchesCollection(work('DRAFT', 'A Rose'), 'all', '  rose ')).toBe(true);
    expect(matchesCollection(work('DRAFT', 'x', 'وردة'), 'DRAFT', 'وردة')).toBe(true);
    expect(matchesCollection(work('DRAFT', 'x', '', 'Ink'), 'PUBLISHED', 'ink')).toBe(false);
  });

  it('counts across the whole collection when the server gives counts', () => {
    const loaded = [work('PUBLISHED', 'a'), work('DRAFT', 'b')];
    expect(filterCount('all', loaded, 250, { PUBLISHED: 200, DRAFT: 50 })).toBe(250);
    expect(filterCount('DRAFT', loaded, 250, { PUBLISHED: 200, DRAFT: 50 })).toBe(50);
    expect(filterCount('DRAFT', loaded, 250, { PUBLISHED: 250 })).toBe(0);
  });

  it('falls back to the loaded works without server counts', () => {
    expect(filterCount('DRAFT', [work('PUBLISHED', 'a'), work('DRAFT', 'b')], 2, null)).toBe(1);
  });

  it('needs the whole collection only to search or filter a partly loaded one', () => {
    expect(needsWholeCollection('all', '', 100, 250)).toBe(false);
    expect(needsWholeCollection('all', ' rose', 100, 250)).toBe(true);
    expect(needsWholeCollection('DRAFT', '', 100, 250)).toBe(true);
    expect(needsWholeCollection('DRAFT', 'rose', 250, 250)).toBe(false);
    expect(needsWholeCollection('all', '   ', 100, 250)).toBe(false);
  });
});
