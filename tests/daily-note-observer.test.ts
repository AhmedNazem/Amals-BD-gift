import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {observeDailyNotes} from '../apps/web/src/components/admin/observe-daily-notes';
const note={position:1,total:30,day:'2026-12-08',text:'A note',textAr:'',signature:'',signatureAr:'',openedAt:null};
let doc:EventTarget&{visibilityState:string},win:EventTarget;
let stop:(()=>void)|undefined;
beforeEach(()=>{
  vi.useFakeTimers();doc=Object.assign(new EventTarget(),{visibilityState:'visible'});win=new EventTarget();
  vi.stubGlobal('document',doc);vi.stubGlobal('window',win);
});
afterEach(()=>{stop?.();stop=undefined;vi.useRealTimers();vi.unstubAllGlobals();});
const flush=()=>vi.advanceTimersByTimeAsync(0);

it('refreshes on return without duplicate requests or repeated same-day popups',async()=>{
  const read=vi.fn(async()=>({note,refreshAfterMs:3600000})),result=vi.fn(),fresh=vi.fn();
  stop=observeDailyNotes(read,result,fresh);await flush();expect(fresh).toHaveBeenCalledTimes(1);
  win.dispatchEvent(new Event('focus'));doc.dispatchEvent(new Event('visibilitychange'));win.dispatchEvent(new Event('pageshow'));await flush();
  expect(read).toHaveBeenCalledTimes(2);expect(fresh).toHaveBeenCalledTimes(1);
});
it('opens the next daily delivery at the server boundary with no new login',async()=>{
  const read=vi.fn().mockResolvedValueOnce({note,refreshAfterMs:1000})
    .mockResolvedValue({note:{...note,position:2,day:'2026-12-09'},refreshAfterMs:86400000});
  const result=vi.fn(),fresh=vi.fn();stop=observeDailyNotes(read,result,fresh);await flush();await vi.advanceTimersByTimeAsync(1000);
  expect(read).toHaveBeenCalledTimes(2);expect(fresh).toHaveBeenCalledTimes(2);expect(result.mock.lastCall?.[0].position).toBe(2);
});
it('does not fetch in a hidden tab, and recovers from transient errors on return',async()=>{
  doc.visibilityState='hidden';const read=vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({note,refreshAfterMs:60000});
  const fresh=vi.fn();stop=observeDailyNotes(read,vi.fn(),fresh);expect(read).not.toHaveBeenCalled();
  doc.visibilityState='visible';doc.dispatchEvent(new Event('visibilitychange'));await flush();expect(fresh).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(60000);expect(fresh).toHaveBeenCalledOnce();
});
it('does not reopen received notes, exhausted collections or stale replies after sign-out',async()=>{
  let resolve!:(value:{note:typeof note|null})=>void;
  const result=vi.fn(),fresh=vi.fn(),read=vi.fn(()=>new Promise<{note:typeof note|null}>(done=>resolve=done));
  stop=observeDailyNotes(read,result,fresh);const signal=read.mock.calls[0]?.[0] as AbortSignal|undefined;
  stop();stop=undefined;resolve({note});await flush();expect(result).not.toHaveBeenCalled();expect(signal?.aborted).toBe(true);
  stop=observeDailyNotes(async()=>({note:{...note,openedAt:'2026-12-08T10:00:00Z'}}),result,fresh);await flush();expect(fresh).not.toHaveBeenCalled();stop();
  stop=observeDailyNotes(async()=>({note:null}),result,fresh);await flush();expect(result).toHaveBeenLastCalledWith(null);expect(fresh).not.toHaveBeenCalled();
});
