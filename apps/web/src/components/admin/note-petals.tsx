import type { CSSProperties } from 'react';

// Fixed, evenly scattered petals, so the drift looks the same on every visit and on every device.
const petals = Array.from({ length: 16 }, (_, i) => ({
  '--x': `${(i * 37 + 9) % 97}%`,
  '--delay': `${((i * 53) % 80) / 10 + 0.8}s`,
  '--fall': `${10 + ((i * 29) % 50) / 10}s`,
  '--s': `${13 + ((i * 7) % 9)}px`,
  '--sway': `${(i % 2 ? 1 : -1) * (22 + ((i * 13) % 36))}px`,
  '--turn': `${(i * 47) % 360}deg`,
}));

/** Rose petals that drift down across the last letter twice, then are gone. Hidden with reduced motion. */
export function NotePetals() {
  return (
    <div className="note-petals" aria-hidden="true">
      {petals.map((style, i) => (
        <span key={i} style={style as CSSProperties}>
          <i />
        </span>
      ))}
    </div>
  );
}
