import {useCallback, useEffect, useRef, useState, type PointerEvent} from 'react';

const duration = 1900;
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Drive the flower and the ring from one clock without re-rendering the petals on every frame. */
export function useBloom() {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0), frame = useRef(0);
  const pointer = useRef<number | null>(null);
  const [phase,setPhase] = useState<'bud'|'holding'|'open'>('bud');
  const drive = useCallback((grow:boolean) => {
    cancelAnimationFrame(frame.current);
    const start = performance.now(), from = progress.current;
    setPhase(grow?'holding':'bud');
    const tick = (now:number) => {
      const elapsed = Math.max(0,now-start);
      const next = prefersReducedMotion() ? Number(grow) : from + elapsed / (grow ? duration : -950);
      progress.current = Math.max(0,Math.min(1,next));
      root.current?.style.setProperty('--bloom',String(progress.current));
      if(grow ? next >= 1 : next <= 0) {
        pointer.current = null;
        setPhase(grow?'open':'bud');
      } else frame.current = requestAnimationFrame(tick);
    };
    tick(start);
  },[]);
  const release = useCallback(() => {
    if(pointer.current === null) return;
    pointer.current = null;
    drive(false);
  },[drive]);
  useEffect(()=>{
    window.addEventListener('blur',release);
    document.addEventListener('visibilitychange',release);
    return ()=>{
      cancelAnimationFrame(frame.current);
      window.removeEventListener('blur',release);
      document.removeEventListener('visibilitychange',release);
    };
  },[release]);
  const end = (e:PointerEvent) => { if(pointer.current===e.pointerId) release(); };
  return {root,phase,reset:()=>drive(false),press:{
    onPointerDown(e:PointerEvent<HTMLButtonElement>) {
      if(!e.isPrimary || e.button!==0 || phase!=='bud') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointer.current = e.pointerId;
      drive(true);
    },
    onPointerUp:end, onPointerCancel:end, onLostPointerCapture:end,
    onContextMenu(e:React.MouseEvent){e.preventDefault();},
    onClick(e:React.MouseEvent) {
      // Keyboard, switch controls and screen readers can open the flower with one activation.
      if(e.detail===0 && phase==='bud') drive(true);
    },
  }};
}
