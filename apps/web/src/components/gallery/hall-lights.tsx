'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const white = new THREE.Color('#ffffff');
const morning = { ambient: new THREE.Color('#ffe3c2'), sun: new THREE.Color('#ffd29e') };
const seconds = 7;

/** The hall's light. On her birthday it warms slowly, like a morning sun, once she arrives; at once with reduced motion. */
export function HallLights({ warm, reduced }: { warm: boolean; reduced: boolean }) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const warmth = useRef(0);
  useFrame((_, delta) => {
    if (!warm || warmth.current >= 1 || !ambient.current || !sun.current) return;
    warmth.current = reduced ? 1 : Math.min(1, warmth.current + Math.min(delta, 0.1) / seconds);
    const k = THREE.MathUtils.smootherstep(warmth.current, 0, 1);
    ambient.current.color.lerpColors(white, morning.ambient, k);
    ambient.current.intensity = 1.1 + 0.06 * k;
    sun.current.color.lerpColors(white, morning.sun, k);
    sun.current.intensity = 1.8 + 0.25 * k;
  });
  return (
    <>
      <ambientLight ref={ambient} intensity={1.1} />
      <directionalLight ref={sun} position={[0, 5, 4]} intensity={1.8} />
    </>
  );
}
