export const revealTiming = Object.freeze({ default: 3.4, min: 2, max: 8, step: 0.2 });

export function revealDuration(value) {
  return typeof value === 'number' && Number.isFinite(value) &&
    value >= revealTiming.min && value <= revealTiming.max ? value : revealTiming.default;
}
