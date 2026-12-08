export const revealVersion: 1;
export const revealFamilies: readonly ['ink', 'botanical', 'water', 'portrait', 'gesture', 'light'];
export const revealPresetIds: readonly [
  'ink-drop', 'rose-unfurl', 'leaf-veins', 'pollen-drift', 'twin-blossoms', 'petal-fall',
  'tidal-wash', 'rain-rings', 'river-delta', 'mist-lifting', 'waterline', 'capillary-ink',
  'portrait-halo', 'silhouette-trace', 'window-light', 'charcoal-sweep', 'dry-brush',
  'palette-knife', 'violin-resonance', 'ribbon-phrase', 'crescent-light', 'constellation',
  'lantern-glow', 'paper-develop'
];
export type RevealPresetId = (typeof revealPresetIds)[number];
export type RevealFamily = (typeof revealFamilies)[number];
export type RevealPreset = Readonly<{
  id: RevealPresetId; family: RevealFamily; x: number; y: number;
  curve: 'pool' | 'petal' | 'trace' | 'linear' | 'haze';
  impact: 'none' | 'drop' | 'petals' | 'glow'; version: 1;
}>;
export const revealPresets: readonly RevealPreset[];
export function getRevealPreset(id: unknown, version?: number): RevealPreset | undefined;
export function revealVariant(ratio: number): 'portrait' | 'landscape' | 'square';
export function revealMap(id: RevealPresetId, ratio: number, version?: number): string | undefined;
export function revealStencil(id: RevealPresetId): string;
