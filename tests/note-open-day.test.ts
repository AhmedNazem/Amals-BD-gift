import {expect,it,vi} from 'vitest';
vi.mock('../apps/api/src/db.js',()=>({db:{noteDelivery:{updateMany:vi.fn(async()=>({count:1}))}}}));
import {db} from '../apps/api/src/db';
import {markOpened} from '../apps/api/src/notes';

it('opening an older envelope after midnight does not mark the new day as read',async()=>{
  const now=new Date('2026-12-08T21:01:00Z');
  await markOpened(now,'2026-12-08');
  expect(db.noteDelivery.updateMany).toHaveBeenLastCalledWith({where:{day:'2026-12-08',openedAt:null},data:{openedAt:now}});
});
