/**
 * Fine controls on top of any reveal effect, none of which needs a map redrawn:
 * softness widens the edge band, spread lets the reveal open wide sooner, and direction inverts the map so the
 * painting arrives from the edges inward. A painting without a style reveals exactly as before.
 */
export const revealStyleDefaults = Object.freeze({ softness: 0, spread: 0, direction: 'out', accent: 'own' });
/** Colours for an effect's drop, petals or glow; 'own' keeps the colour each effect was drawn with. */
export const revealAccents = Object.freeze({ rose: '#c98b95', ink: '#3f3742', gold: '#c9a15f', sage: '#8fa58a', sky: '#8fa7bd' });
export const revealAccentIds = Object.freeze(['own', ...Object.keys(revealAccents)]);
export const revealStyleDirections = Object.freeze(['out', 'in']);
const crisp = 14;
const matrices = { out: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0', in: '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1 0 0 0 1' };
const unit = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;

export function isRevealStyle(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).every(([key, item]) =>
    key === 'direction' ? revealStyleDirections.includes(item) : key === 'accent' ? revealAccentIds.includes(item)
      : (key === 'softness' || key === 'spread') && unit(item));
}
export function revealStyle(value) {
  return { ...revealStyleDefaults, ...(isRevealStyle(value) ? value : {}) };
}
export function isDefaultRevealStyle(value) {
  const style = revealStyle(value);
  return style.softness === 0 && style.spread === 0 && style.direction === 'out' && style.accent === 'own';
}
/** The impact's colour for a style, or null to keep the effect's own. */
export function revealAccentColor(value) {
  return revealAccents[revealStyle(value).accent] ?? null;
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
/** A painting's own style when it has one, otherwise the exhibition's default. */
export function inheritRevealStyle(own, exhibition) {
  return own ?? exhibition ?? null;
}
/**
 * What a painting should store for the style she chose: nothing when it matches the exhibition's default, the
 * plain look written out when that differs from the default, otherwise only the keys that differ from plain.
 */
export function ownRevealStyle(chosen, exhibition) {
  const style = revealStyle(chosen), inherited = revealStyle(exhibition);
  const same = Object.keys(revealStyleDefaults).every(key => style[key] === inherited[key]);
  if (same) return null;
  if (isDefaultRevealStyle(style)) return { ...revealStyleDefaults };
  return Object.fromEntries(Object.entries(style).filter(([key, value]) => value !== revealStyleDefaults[key]));
}
