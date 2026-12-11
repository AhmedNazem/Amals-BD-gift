'use client';
import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { settle } from '@/lib/motion';

// Motion's animation features arrive in their own file after the dashboard shows, so the first paint does not wait.
const features = () => import('./studio-motion-features').then((module) => module.default);

/** Motion for the artist dashboard: loaded lazily, one timing, and calm when her device asks for reduced motion. */
export function StudioMotion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user" transition={settle}>{children}</MotionConfig>
    </LazyMotion>
  );
}
