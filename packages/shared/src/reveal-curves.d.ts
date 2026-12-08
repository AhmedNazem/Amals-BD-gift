import type { RevealPreset } from './reveal-presets.js';
export function revealReach(curve: RevealPreset['curve'], progress: number): number;
export function revealCurve(curve: RevealPreset['curve']): { values: string; keyTimes: string };
