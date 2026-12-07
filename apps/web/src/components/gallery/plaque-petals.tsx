'use client';
import { useEffect, useRef } from 'react';

const count = 108;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const fraction = (index: number, seed: number) => {
  const noise = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return noise - Math.floor(noise);
};

export function PlaquePetals() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const layer = ref.current!;
    const paper = layer.parentElement!;
    const dialog = paper.closest('dialog')!;
    const name = paper.querySelector<HTMLElement>('.artist-plaque-mark')!;
    const bed = paper.querySelector<HTMLElement>('.rose-bed')!;
    const ctx = layer.getContext('2d');
    if (!ctx) return;
    const brush = document.createElement('canvas');
    brush.width = 18; brush.height = 12;
    const ink = brush.getContext('2d')!;
    const blush = ink.createLinearGradient(0,0,16,11);
    blush.addColorStop(0,'#ffe4eb'); blush.addColorStop(.5,'#e9b1c0'); blush.addColorStop(1,'#b56781');
    ink.fillStyle = blush;
    ink.beginPath(); ink.moveTo(1,10); ink.bezierCurveTo(0,2,9,-1,13,2);
    ink.lineTo(15,1); ink.bezierCurveTo(21,5,10,14,1,10); ink.fill();
    let scale = 1;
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
      scale = Math.min(window.devicePixelRatio || 1, 1.5, 2048 / Math.max(1, layer.clientHeight));
      layer.width = Math.max(1,Math.round(layer.clientWidth*scale));
      layer.height = Math.max(1,Math.round(layer.clientHeight*scale));
      return Array.from({length:count}, (_, i) => {
        const along = i / (count - 1);
        const phase = along * along * (3 - 2 * along);
        const sx = name.offsetLeft + name.offsetWidth * (rtl ? 1 - phase : phase);
        const sy = name.offsetTop + name.offsetHeight * (.48 + .16 * Math.sin(i * .55));
        const x = left + fraction(i, 41) * (right - left);
        const floor = top + bed.offsetHeight - 14 - fraction(i, 31) * 28;
        return {sx, sy, x, y:floor, floor, vx:0, vy:0, angle:i*47, spin:0, along, size:4.5+fraction(i,17)*4};
      });
    }
    function paint(time: number) {
      frame = 0;
      const dt = clamp((time - previous) / 1000, .001, .035);
      previous = time;
      const elapsed = time - opened;
      const finished = motion.matches || dialog.hasAttribute('data-settled');
      let active = false;
      const ink = ctx!;
      ink.setTransform(1,0,0,1,0,0); ink.clearRect(0,0,layer.width,layer.height);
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
        if (age === 0) continue;
        const theta = rotation*Math.PI/180, cos=Math.cos(theta)*scale, sin=Math.sin(theta)*scale;
        ink.setTransform(cos,sin,-sin,cos,x*scale,y*scale);
        ink.globalAlpha=Math.min(1,age*9);
        const height=p.size*(.55+.14*Math.cos(age*6));
        ink.drawImage(brush,-p.size/2,-height/2,p.size,height);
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
  return <canvas ref={ref} className="rose-fall" aria-hidden="true" />;
}
