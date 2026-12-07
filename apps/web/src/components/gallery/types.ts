import type { MutableRefObject } from 'react';
import type { Room, Pose } from '@/lib/journey';
export type Runtime = {
  pose: Pose;
  velocity: number;
  gatheredWalk?: boolean;
  facing: number;
  keys: Set<string>;
  moveTo: Pose | null;
  camera: [number, number, number];
  look: [number, number, number];
  room: Room;
};
export type RuntimeRef = MutableRefObject<Runtime>;
export type Snapshot = {
  pose: Pose;
  camera: [number, number, number];
  look: [number, number, number];
  room: Room;
};
