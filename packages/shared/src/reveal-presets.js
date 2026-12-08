export const revealVersion = 1;
export const revealFamilies = Object.freeze(['ink', 'botanical', 'water', 'portrait', 'gesture', 'light']);
const entries = [
  ['ink-drop', 'ink', .5, .47, 'pool', 'drop'],
  ['rose-unfurl', 'botanical', .5, .47, 'petal'],
  ['leaf-veins', 'botanical', .5, .65, 'trace'],
  ['pollen-drift', 'botanical', .4, .35, 'haze'],
  ['twin-blossoms', 'botanical', .35, .38, 'petal'],
  ['petal-fall', 'botanical', .32, .25, 'petal', 'petals'],
  ['tidal-wash', 'water', .2, .85, 'linear'],
  ['rain-rings', 'water', .45, .4, 'pool'],
  ['river-delta', 'water', .5, .12, 'trace'],
  ['mist-lifting', 'water', .5, .8, 'haze'],
  ['waterline', 'water', .5, .9, 'linear'],
  ['capillary-ink', 'ink', .5, .5, 'trace'],
  ['portrait-halo', 'portrait', .5, .34, 'haze'],
  ['silhouette-trace', 'portrait', .48, .2, 'trace'],
  ['window-light', 'light', .5, .25, 'haze'],
  ['charcoal-sweep', 'gesture', .1, .8, 'linear'],
  ['dry-brush', 'gesture', .1, .5, 'linear'],
  ['palette-knife', 'gesture', .15, .2, 'linear'],
  ['violin-resonance', 'gesture', .5, .55, 'pool'],
  ['ribbon-phrase', 'gesture', .15, .65, 'trace'],
  ['crescent-light', 'light', .5, .42, 'petal'],
  ['constellation', 'light', .35, .25, 'pool'],
  ['lantern-glow', 'light', .5, .62, 'haze', 'glow'],
  ['paper-develop', 'ink', .5, .45, 'haze'],
];
export const revealPresets = Object.freeze(entries.map(([id, family, x, y, curve, impact = 'none']) =>
  Object.freeze({ id, family, x, y, curve, impact, version: revealVersion })));
export const revealPresetIds = Object.freeze(revealPresets.map(preset => preset.id));
export function getRevealPreset(id, version = revealVersion) {
  return version === revealVersion ? revealPresets.find(preset => preset.id === id) : undefined;
}
export function revealVariant(ratio) { return ratio < .8 ? 'portrait' : ratio > 1.25 ? 'landscape' : 'square'; }
export function revealMap(id, ratio, version = revealVersion) {
  return getRevealPreset(id, version) ? `/reveals/presets/v${version}/${id}-${revealVariant(ratio)}.png` : undefined;
}
export function revealStencil(id) { return `/reveals/presets/v${revealVersion}/${id}-stencil.png`; }
