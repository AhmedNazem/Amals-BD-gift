export type RevealStyle = { softness?: number; spread?: number; direction?: 'out' | 'in' };
export const revealStyleDefaults: Readonly<Required<RevealStyle>>;
export const revealStyleDirections: readonly ['out', 'in'];
export function isRevealStyle(value: unknown): value is RevealStyle;
export function revealStyle(value: unknown): Required<RevealStyle>;
export function isDefaultRevealStyle(value: unknown): boolean;
export function revealSweep(curve: { values: string; keyTimes: string }, value: unknown):
  { values: string; keyTimes: string; slope: number; matrix: string; inward: boolean };
export function inheritRevealStyle(own: RevealStyle | null | undefined, exhibition: RevealStyle | null | undefined): RevealStyle | null;
export function ownRevealStyle(chosen: RevealStyle | null | undefined, exhibition: RevealStyle | null | undefined): RevealStyle | null;
