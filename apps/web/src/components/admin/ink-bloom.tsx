'use client';
import { useEffect, useRef, useState } from 'react';
import { inkFragment, inkVertex } from './ink-bloom-shader';

import { loadInkMark } from './ink-mark';

const scale = 0.5; // watercolour is soft: half the CSS pixels is plenty, and four times cheaper
const frame = 1000 / 30; // and slow, so thirty frames a second

function program(gl: WebGLRenderingContext) {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, shader(gl.VERTEX_SHADER, inkVertex));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, inkFragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(p, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  return { p, corners };
}

/**
 * The sign-in page's living background: ink blooming on paper that turns toward the pointer.
 * Still with reduced motion; a painted gradient where WebGL is unavailable.
 */
export function InkBloom() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    const made = gl && !gl.isContextLost() ? program(gl) : null;
    if (!gl || !made) return setFlat(true);
    const { p } = made;
    const u = (name: string) => gl.getUniformLocation(p, name);
    const [aspect, time, grow, stir, pointer] = ['aspect', 'time', 'grow', 'stir', 'pointer'].map(u);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: 0.32, y: 0.55 }, at = { ...target };
    let energy = 0, last = 0, raf = 0;
    let loaded = false, lastMove = -Infinity;
    const center = u('center');
    const start = performance.now();

    const draw = (now: number) => {
      if (!loaded) return;
      const age = (now - start) / 1000;
      const opening = still ? 1 : Math.min(1, age / 2.8);
      gl.uniform1f(time, still ? 40 : 40 + age);
      gl.uniform1f(grow, 1 - Math.pow(1 - opening, 3));
      gl.uniform1f(stir, energy);
      gl.uniform2f(pointer, at.x, at.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      el.width = Math.max(1, Math.round(el.clientWidth * scale));
      el.height = Math.max(1, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform1f(aspect, el.width / el.height);
      const narrow = el.clientWidth < 768 || (el.clientWidth <= 1100 && el.clientHeight > el.clientWidth);
      gl.uniform2f(center, narrow ? 0.50 : el.closest('[dir]')?.getAttribute('dir') === 'rtl' ? 0.67 : 0.33, narrow ? 0.81 : 0.55);
      draw(performance.now());
    };
    const tick = (now: number) => {
      raf = 0;
      const elapsed = Math.min(now - last, 100);
      if (elapsed >= frame - 1) {
        last = now;
        const active = now - lastMove < 180;
        const follow = 1 - Math.exp(-elapsed / 150);
        at.x += (target.x - at.x) * follow;
        at.y += (target.y - at.y) * follow;
        energy += ((active ? 1 : 0) - energy) * (1 - Math.exp(-elapsed / (active ? 290 : 2300)));
        if (!active && energy < 0.004) energy = 0;
        draw(now);
      }
      if (energy || now - lastMove < 180 || now - start < 2900) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (loaded && !still && !raf) raf = requestAnimationFrame(tick);
    };
    const release = () => { lastMove = -Infinity; };
    const move = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('.artist-login,header,footer,a,button,input')) {
        release();
        return;
      }
      lastMove = performance.now();
      target.x = e.clientX / innerWidth;
      target.y = 1 - e.clientY / innerHeight;
      wake();
    };
    const disposeMark = loadInkMark(gl, () => { loaded = true; size(); wake(); }, () => setFlat(true));
    size();
    const watch = new ResizeObserver(size);
    watch.observe(el);
    if (!still) {
      addEventListener('pointermove', move, { passive: true });
      addEventListener('pointerdown', move, { passive: true });
      addEventListener('focusin', release);
      addEventListener('blur', release);
      addEventListener('pointerup', release);
    }
    return () => {
      cancelAnimationFrame(raf);
      disposeMark();
      watch.disconnect();
      removeEventListener('focusin', release);
      removeEventListener('blur', release);
      removeEventListener('pointerup', release);
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', move);
      // Release only what this run made: the canvas keeps its context if React mounts it again.
      gl.deleteBuffer(made.corners);
      gl.deleteProgram(p);
    };
  }, []);
  if (flat) return <div className="ink-bloom" data-flat aria-hidden="true" />;
  return <canvas ref={canvas} className="ink-bloom" aria-hidden="true" />;
}
