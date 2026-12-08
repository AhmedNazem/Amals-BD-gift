const clamp = value => Math.max(0, Math.min(1, value));
export function revealReach(curve, progress) {
  const t = clamp((progress - .115) / .81);
  const power = { pool: 1.55, petal: 1.25, trace: 1.12, linear: 1, haze: 1.32 }[curve] ?? 1;
  const reach = 1 - Math.pow(1 - t, power);
  const settle = clamp((t - .72) / .28);
  return reach + settle * settle * (3 - 2 * settle) * .08;
}
export function revealCurve(curve) {
  const samples = Array.from({ length: 49 }, (_, index) => index / 48);
  return {
    values: samples.map(progress => (-14 + 14 * revealReach(curve, progress)).toFixed(4)).join(';'),
    keyTimes: samples.map(progress => progress.toFixed(6)).join(';'),
  };
}
