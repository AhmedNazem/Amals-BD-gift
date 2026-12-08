import { getRevealPreset } from './reveal-presets.js';
export const revealFocusBounds = Object.freeze({ min:.05, max:.95, step:.01 });
const anchors = {
  'ink-drop':[.5,.47], 'rose-unfurl':[.5,.47], 'pollen-drift':[.18,.77],
  'twin-blossoms':[.31,.67], 'petal-fall':[.32,.25], 'rain-rings':[.29,.27],
  'portrait-halo':[.5,.34], 'silhouette-trace':[.4734,.0928],
  'violin-resonance':[.5,.55], 'ribbon-phrase':[.1,.7136], 'crescent-light':[.4874,.1413],
  'constellation':[.35,.25], 'lantern-glow':[.5,.62], 'paper-develop':[.5,.45],
};
export function isRevealFocus(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === 2 && ['x','y'].every(key => typeof value[key] === 'number' &&
      Number.isFinite(value[key]) && value[key] >= revealFocusBounds.min && value[key] <= revealFocusBounds.max);
}
export function revealFocusAnchor(art) {
  const preset = getRevealPreset(art.revealPreset, art.revealVersion ?? 1);
  if (art.revealPreset && !preset) return null;
  const point = preset ? anchors[preset.id] : art.motif === 'rose' ? [.55,.26] : art.motif === 'music' ? [.58,.55] : null;
  return point ? { x:point[0], y:point[1] } : null;
}
export function revealFocusPoint(art) {
  const anchor = revealFocusAnchor(art);
  return anchor && isRevealFocus(art.revealFocus) ? { ...art.revealFocus } : anchor;
}
export function revealFocusWarp(art) {
  const from = revealFocusAnchor(art), to = revealFocusPoint(art);
  return from && to && (Math.abs(from.x-to.x) > .00001 || Math.abs(from.y-to.y) > .00001) ? { from, to } : null;
}
export function boundRevealFocus(point) {
  const bound = value => Math.round(Math.max(revealFocusBounds.min, Math.min(revealFocusBounds.max, value))*1000)/1000;
  return { x:bound(point.x), y:bound(point.y) };
}
export function remapRevealPoint(point, from, to) {
  const axis = (value, start, end) => value === 0 || value === 1 ? value : value === start ? end
    : value < start ? value*end/start : end+(value-start)*(1-end)/(1-start);
  return { x:axis(point.x,from.x,to.x), y:axis(point.y,from.y,to.y) };
}
export function revealFocusSlices(from, to) {
  if (!isRevealFocus(from) || !isRevealFocus(to)) return [];
  const sourceX=[0,from.x,1], sourceY=[0,from.y,1], targetX=[0,to.x,1], targetY=[0,to.y,1];
  return [0,1].flatMap(row => [0,1].map(column => ({
    x:targetX[column]*100, y:targetY[row]*100,
    width:(targetX[column+1]-targetX[column])*100, height:(targetY[row+1]-targetY[row])*100,
    viewBox:[sourceX[column]*100,sourceY[row]*100,(sourceX[column+1]-sourceX[column])*100,(sourceY[row+1]-sourceY[row])*100].join(' '),
  })));
}
