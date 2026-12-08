import type {DailyNote} from './use-daily-note';

type Result={note:DailyNote|null;refreshAt?:string;refreshAfterMs?:number};
export const noteIdentity=(note:DailyNote|null)=>note?`${note.day}:${note.position}`:'';

/** One visible-tab request at a time. The server owns the date and delivery order. */
export function observeDailyNotes(read:(signal:AbortSignal)=>Promise<Result>,onResult:(note:DailyNote|null)=>void,onFresh:()=>void){
  let live=true,busy=false,timer:ReturnType<typeof setTimeout>,announced='';
  const abort=new AbortController();
  const schedule=(at?:string,after?:number)=>{
    clearTimeout(timer);const time=at?Date.parse(at):NaN;
    const delay=typeof after==='number'&&Number.isFinite(after)?after:(Number.isFinite(time)?time-Date.now():60000);
    timer=setTimeout(refresh,Math.max(1000,Math.min(86400000,delay)));
  };
  async function refresh(){
    if(!live||busy||document.visibilityState==='hidden')return;
    busy=true;
    const attempt=new AbortController(),cancel=()=>attempt.abort();
    abort.signal.addEventListener('abort',cancel,{once:true});
    const deadline=setTimeout(cancel,10000);
    try{
      const result=await read(attempt.signal);if(!live)return;
      onResult(result.note);
      const identity=noteIdentity(result.note);
      if(result.note&&!result.note.openedAt&&identity!==announced){announced=identity;onFresh();}
      schedule(result.refreshAt,result.refreshAfterMs);
    }catch{if(live)schedule();}finally{clearTimeout(deadline);abort.signal.removeEventListener('abort',cancel);busy=false;}
  }
  const resume=()=>{void refresh();};
  document.addEventListener('visibilitychange',resume);window.addEventListener('focus',resume);window.addEventListener('pageshow',resume);
  void refresh();
  return()=>{live=false;clearTimeout(timer);abort.abort();document.removeEventListener('visibilitychange',resume);window.removeEventListener('focus',resume);window.removeEventListener('pageshow',resume);};
}
