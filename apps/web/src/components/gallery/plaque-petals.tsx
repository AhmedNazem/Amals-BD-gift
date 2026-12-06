'use client';
import { useEffect, useRef } from 'react';

const count = 108;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const fraction = (index: number, seed: number) => {
  const noise = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return noise - Math.floor(noise);
};

export function PlaquePetals() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current!;
    const paper = layer.parentElement!;
    const dialog = paper.closest('dialog')!;
    const name = paper.querySelector<HTMLElement>('.artist-plaque-mark')!;
    const bed = paper.querySelector<HTMLElement>('.rose-bed')!;
    const petals = Array.from(layer.children) as HTMLElement[];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, opened = 0, previous = 0;
    let pointer: {x: number; y: number} | null = null;
    let particles: ReturnType<typeof seed> = [];
    let left = 0, right = 0, top = 0;
    function seed() {
      left = bed.offsetLeft;
      right = left + bed.offsetWidth - 20;
      top = bed.offsetTop;
      const rtl = getComputedStyle(name).direction === 'rtl';
      return petals.map((el, i) => {
        const along = i / (count - 1);
        const phase = along * along * (3 - 2 * along);
        const sx = name.offsetLeft + name.offsetWidth * (rtl ? 1 - phase : phase);
        const sy = name.offsetTop + name.offsetHeight * (.48 + .16 * Math.sin(i * .55));
        const x = left + fraction(i, 41) * (right - left);
        const floor = top + bed.offsetHeight - 14 - fraction(i, 31) * 28;
        return {el, sx, sy, x, y:floor, floor, vx:0, vy:0, angle:i*47, spin:0, along, lastTransform:'', lastOpacity:''};
      });
    }
    function paint(time: number) {
      frame = 0;
      const dt = clamp((time - previous) / 1000, .001, .035);
      previous = time;
      const elapsed = time - opened;
      const finished = motion.matches || dialog.hasAttribute('data-settled');
      let active = false;
      for (const p of particles) {
        const age = finished ? 1 : clamp((elapsed - 350 - p.along * 1500) / (2100 + 850*fraction(Math.round(p.along*(count-1)),53)), 0, 1);
        let x = p.x, y = p.y, rotation = p.angle;
        if (age < 1) {
          active = true;
          const wave = Math.sin(age*Math.PI);
          x = p.sx + (p.x-p.sx)*age + wave*Math.sin(age*8+p.angle)*23;
          y = p.sy + (p.y-p.sy)*age*age - wave*24;
          rotation += (1-age)*205;
        } else if (!motion.matches) {
          if (pointer) {
            const dx=x-pointer.x, dy=y-pointer.y, dist=Math.hypot(dx,dy);
            if (dist<58) {
              const force=(58-dist)*20*dt;
              p.vx += force*dx/Math.max(dist,1);
              p.vy -= force*.78;
              p.spin += force*(dx<0?-1:1);
            }
          }
          if (p.y < p.floor || Math.abs(p.vy) > .2) p.vy += 240*dt;
          p.vx *= Math.exp(-3.6*dt);
          p.spin *= Math.exp(-3*dt);
          p.x = clamp(p.x+p.vx*dt, left, right);
          p.y = clamp(p.y+p.vy*dt, top+3, p.floor);
          if (p.y===p.floor && p.vy>0) p.vy=0;
          p.angle += p.spin*dt;
          x=p.x; y=p.y; rotation=p.angle;
          active ||= Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.spin)>.5 || p.y<p.floor;
        }
        const opacity = Math.min(1,age*9).toFixed(2);
        if (opacity !== p.lastOpacity) p.el.style.opacity = p.lastOpacity = opacity;
        const transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rotation.toFixed(1)}deg) scaleY(${1-.46*Math.sin(age*Math.PI*3)**2})`;
        if (transform !== p.lastTransform) p.el.style.transform = p.lastTransform = transform;
      }
      if (active && dialog.open) frame=requestAnimationFrame(paint);
    }
    function wake() { if (!frame && dialog.open) frame=requestAnimationFrame(paint); }
    function reset() {
      cancelAnimationFrame(frame); frame=0; pointer=null;
      if (!dialog.open) return;
      particles=seed(); previous=opened=performance.now(); wake();
    }
    function move(e: PointerEvent) {
      if (motion.matches) return;
      const box=layer.getBoundingClientRect();
      pointer={x:e.clientX-box.left,y:e.clientY-box.top}; wake();
    }
    const leave=()=>{pointer=null;};
    const resize=new ResizeObserver(()=>{if(dialog.open){particles=seed();wake();}});
    resize.observe(layer); resize.observe(name); resize.observe(bed);
    dialog.addEventListener('toggle',reset); motion.addEventListener('change',reset);
    bed.addEventListener('pointermove',move); bed.addEventListener('pointerleave',leave);
    return ()=>{
      cancelAnimationFrame(frame); resize.disconnect();
      dialog.removeEventListener('toggle',reset); motion.removeEventListener('change',reset);
      bed.removeEventListener('pointermove',move); bed.removeEventListener('pointerleave',leave);
    };
  },[]);
  return <div ref={ref} className="rose-fall" aria-hidden="true">
    {Array.from({length:count},(_,i)=><i key={i} />)}
  </div>;
}
