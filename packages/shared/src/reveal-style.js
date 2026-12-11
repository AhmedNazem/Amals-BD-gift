/**
 * Fine controls on top of any reveal effect, none of which needs a map redrawn:
 * softness widens the edge band, spread lets the reveal open wide sooner, and direction inverts the map so the
 * painting arrives from the edges inward. A painting without a style reveals exactly as before.
 */
export const revealStyleDefaults = Object.freeze({ softness: 0, spread: 0, direction: 'out' });
export const revealStyleDirections = Object.freeze(['out', 'in']);
const crisp = 14;
const matrices = { out: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0', in: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1 0 0 0 1' };
const unit = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;

export function isRevealStyle(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).every(([key, item]) =>
    key === 'direction' ? revealStyleDirections.includes(item) : (key === 'softness' || key === 'spread') && unit(item));
}
export function revealStyle(value) {
  return { ...revealStyleDefaults, ...(isRevealStyle(value) ? value : {}) };
}
export function isDefaultRevealStyle(value) {
  const style = revealStyle(value);
  return style.softness === 0 && style.spread === 0 && style.direction === 'out';
}
/** The wash filter's slope, colour matrix and intercept keyframes for a reveal curve drawn at the crisp slope. */
export function revealSweep(curve, value) {
  const style = revealStyle(value), inward = style.direction === 'in';
  if (isDefaultRevealStyle(style)) return { ...curve, slope: crisp, matrix: matrices.out, inward };
  const slope = crisp - 11 * style.softness, finish = (crisp - slope) / 11, power = 1 + 3 * style.spread;
  const values = curve.values.split(';').map(Number).map(intercept => {
    const reach = (intercept + crisp) / crisp;
    const spread = reach >= 1 ? reach : 1 - Math.pow(1 - Math.max(0, reach), power);
    return (slope * (spread - 1) + spread * finish).toFixed(4);
  }).join(';');
  return { values, keyTimes: curve.keyTimes, slope: Number(slope.toFixed(3)), matrix: matrices[style.direction], inward };
}
