import {describe,expect,it,vi,beforeEach} from 'vitest';
import {isNoteRecipient} from '../apps/api/src/policy';

const owners='Amal@Example.com, helper@example.com';
it('gives the daily notes only to the first studio address',()=>{
  expect(isNoteRecipient(' amal@example.com ',owners)).toBe(true);
  expect(isNoteRecipient('helper@example.com',owners)).toBe(false);
  expect(isNoteRecipient('',owners)).toBe(false);
  expect(isNoteRecipient('amal@example.com','')).toBe(false);
});

const db=vi.hoisted(()=>({
  dailyNote:{findMany:vi.fn(),findUnique:vi.fn()},
  noteDelivery:{findUnique:vi.fn(),findMany:vi.fn(),create:vi.fn(),updateMany:vi.fn()},
}));
vi.mock('../apps/api/src/db.js',()=>({db}));
const note=(position:number)=>({position,text:`Note ${position}`,textAr:`رسالة ${position}`,signature:'',signatureAr:'',illustration:null});

describe('a preview for the other studio account',()=>{
  beforeEach(()=>{
    vi.clearAllMocks();
    db.dailyNote.findMany.mockResolvedValue([note(1),note(2)]);
    db.dailyNote.findUnique.mockImplementation(({where})=>Promise.resolve(note(where.position)));
  });
  it('shows the note Amal will get today without delivering it',async()=>{
    const {previewNote}=await import('../apps/api/src/notes');
    db.noteDelivery.findUnique.mockResolvedValue(null);
    db.noteDelivery.findMany.mockResolvedValue([{position:1}]);
    const shown=await previewNote(new Date('2026-12-14T09:00:00Z'));
    expect(shown).toMatchObject({position:2,text:'Note 2',day:'2026-12-14',openedAt:null,preview:true,total:2});
    expect(db.noteDelivery.create).not.toHaveBeenCalled();
    expect(db.noteDelivery.updateMany).not.toHaveBeenCalled();
  });
  it('shows the note already delivered today, still unopened for the preview',async()=>{
    const {previewNote}=await import('../apps/api/src/notes');
    db.noteDelivery.findUnique.mockResolvedValue({position:1,day:'2026-12-14',openedAt:new Date(),note:note(1)});
    expect(await previewNote(new Date('2026-12-14T09:00:00Z'))).toMatchObject({position:1,openedAt:null,preview:true});
  });
  it('shows nothing once every note has been given',async()=>{
    const {previewNote}=await import('../apps/api/src/notes');
    db.noteDelivery.findUnique.mockResolvedValue(null);
    db.noteDelivery.findMany.mockResolvedValue([{position:1},{position:2}]);
    expect(await previewNote(new Date('2026-12-14T09:00:00Z'))).toBeNull();
  });
});

it('lets the other studio account read every written note in order, recording nothing',async()=>{
  vi.clearAllMocks();
  db.dailyNote.findMany.mockResolvedValue([note(1),{...note(2),text:'',textAr:''},note(3)]);
  const {previewCollection}=await import('../apps/api/src/notes');
  const all=await previewCollection(new Date('2026-12-14T09:00:00Z'));
  expect(all.map(n=>n.position)).toEqual([1,3]);
  expect(all[0]).toMatchObject({text:'Note 1',total:2,day:'2026-12-14',openedAt:null,preview:true});
  expect(db.dailyNote.findMany).toHaveBeenCalledWith(expect.objectContaining({orderBy:{position:'asc'}}));
  expect(db.noteDelivery.create).not.toHaveBeenCalled();
  expect(db.noteDelivery.updateMany).not.toHaveBeenCalled();
});
