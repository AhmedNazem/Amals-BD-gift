// During support, the boot travels backwards by exactly the distance the body advances.
// Swing uses a smooth return curve with the same endpoint velocity as support.
export function footPose(phase: number, pace: number) {
  const stance = .53 - .06 * pace;
  if (phase < stance) return { reach: stance / 2 - phase, lift: 0, pitch: 0 };
  const t = (phase - stance) / (1 - stance);
  const arc = Math.sin(Math.PI * t);
  return {
    reach: -stance / 2 + t * t * (3 - 2 * t) - (1 - stance) * t,
    lift: (.033 + .014 * pace) * arc * arc,
    pitch: -.14 * Math.sin(2 * Math.PI * t) * arc,
  };
}
