// Continuous deterministic grain: no animation-time randomness or flashing pixels.
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a, b, t) => a + (b - a) * t;
function hash(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 71.19) * 43758.5453;
  return n - Math.floor(n);
}
export function noise(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return mix(mix(hash(ix, iy, seed), hash(ix + 1, iy, seed), fx),
    mix(hash(ix, iy + 1, seed), hash(ix + 1, iy + 1, seed), fx), fy);
}
export function grain(x, y, seed = 0) {
  return .57 * noise(x * 7.5, y * 7.5, seed)
    + .28 * noise(x * 19.5, y * 19.5, seed)
    + .15 * noise(x * 55.5, y * 55.5, seed) - .5;
}
export function fibres(x, y, seed = 0) {
  return (noise(x * 180, y * 180, seed) - .5) * .010
    + (noise(x * 240, y * 33, seed + 3) - .5) * .005;
}
export const rough = (x, y, seed, amount = .045) =>
  grain(x, y, seed) * amount + fibres(x, y, seed);
export function pointDistance(x, y, px, py, aspect = 1) {
  return Math.hypot((x - px) * aspect, y - py);
}
