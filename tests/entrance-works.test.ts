import { it, expect } from 'vitest';
import { entranceWorks } from '../apps/web/src/lib/entrance-works';
import { initialLayout } from '../apps/web/src/lib/room-layout';

const works = ['a','b','c','d'].map(id => ({id}));
it('retains the legacy featured order without changing catalog order', () => {
  expect(entranceWorks(works, {...initialLayout, featured:'c'}).map(w => w?.id)).toEqual(['c','a','b','d']);
  expect(works.map(w => w.id)).toEqual(['a','b','c','d']);
});
it('keeps empty and withdrawn wall positions instead of shifting the remaining works', () => {
  const layout = {...initialLayout, entranceSlots:['d',null,'removed']};
  expect(entranceWorks(works, layout)).toEqual([works[3],null,null]);
  expect(entranceWorks(works, {...layout, entranceSlots:[null,null,null]})).toEqual([null,null,null]);
});
