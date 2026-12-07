'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/** Give the mounted room time to upload textures and draw at its starting resolution under cover. */
export function WarmRoom({ mounted, ready, lowerResolution }: {
  mounted: {current: boolean}; ready: () => void; lowerResolution: () => void;
}) {
  const sample = useRef({ elapsed: 0, steady: 0, slow: 0, lowered: false, done: false });
  useFrame((_, delta) => {
    const s = sample.current;
    if (!mounted.current || s.done) return;
    s.elapsed += Math.min(delta, .1);
    s.steady = delta < .034 ? s.steady + 1 : 0;
    if (delta > .045) s.slow++;
    if (s.slow >= 3 && !s.lowered) {
      s.lowered = true;
      lowerResolution();
      s.steady = 0;
      return;
    }
    if (s.steady >= 4 || s.elapsed >= .65) {
      s.done = true;
      ready();
    }
  });
  return null;
}
