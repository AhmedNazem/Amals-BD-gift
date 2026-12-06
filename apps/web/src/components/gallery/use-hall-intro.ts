'use client';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import { atArc, outer, polar } from '@/lib/crescent';
import type { SceneProps } from './scene';

const duration = 4.4;
// High against the outer wall, back where the crescent begins, looking down across the hall to her and the first
// painting. The concave wall keeps the whole curve in view; the line of sight passes well clear of the inner wall.
const high = { a: -1.15, r: outer - 0.7, y: 3.15 };
const ahead = { a: 0.22, r: 6.5, y: 1.0 };
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const eye = new Vector3(), aim = new Vector3();
const place = (out: Vector3, a: number, r: number, y: number) => {
  const p = atArc(a, r);
  return out.set(p.x, y, p.z);
};

/**
 * The hall's opening shot. While the loading cover is up the camera waits high and wide; as it lifts the camera
 * descends and glides around the curve to rest behind her, where the hall's own camera takes over without a seam.
 * Only on the first arrival with the cover, never with reduced motion or an open painting; walking hurries it.
 * Call it after useCrescentMovement, so it runs after that camera step in the same frame.
 */
export function useHallIntro({ runtime, reduced, selected }: SceneProps) {
  const camera = useThree((state) => state.camera);
  const phase = useRef<'start' | 'hold' | 'fly' | 'done'>('start');
  const time = useRef(0);
  // Before the hall's camera step: hand back the resting position it left, so it keeps following her undisturbed.
  useFrame(() => {
    if (phase.current === 'hold' || phase.current === 'fly') camera.position.fromArray(runtime.current.camera);
  }, -1);
  useFrame((_, elapsed) => {
    const s = runtime.current;
    if (phase.current === 'start')
      phase.current = reduced || selected || !document.querySelector('.entrance-cover') ? 'done' : 'hold';
    if (phase.current === 'done') return;
    if (selected || reduced) {
      phase.current = 'done';
      return;
    }
    if (phase.current === 'hold' && !document.querySelector('.entrance-cover:not([data-revealing])')) phase.current = 'fly';
    if (phase.current === 'fly') time.current += (Math.min(elapsed, 0.05) * (s.keys.size || s.moveTo ? 3 : 1)) / duration;
    const t = Math.min(1, time.current);
    if (t >= 1) {
      phase.current = 'done';
      return;
    }
    const rest = polar({ x: s.camera[0], z: s.camera[2] }), focus = polar({ x: s.look[0], z: s.look[2] });
    const glide = smoother(t), descend = smoother(Math.min(1, t * 1.2));
    place(eye, MathUtils.lerp(high.a, rest.a, glide), MathUtils.lerp(high.r, rest.r, glide), MathUtils.lerp(high.y, s.camera[1], descend));
    place(aim, MathUtils.lerp(ahead.a, focus.a, glide), MathUtils.lerp(ahead.r, focus.r, glide), MathUtils.lerp(ahead.y, s.look[1], glide));
    camera.position.copy(eye);
    camera.lookAt(aim);
  });
}
