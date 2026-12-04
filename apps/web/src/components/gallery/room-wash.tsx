import type { CSSProperties } from 'react';
import './wash.css';

// Each sweep has a new shoreline, direction and set of translucent washes.
export function RoomWash({ crossing }: { crossing: number }) {
  const phase = crossing * 2.39996;
  const paths = [0, 1, 2].map((layer) => {
    const coast = Array.from({ length: 19 }, (_, i) => {
      const y = i * 6 - 4;
      const x =
        132 + Math.sin(i * 0.43 + phase + layer * 0.24) * 14 + Math.cos(i * 0.76 - phase) * 5 - layer * 3;
      return [x, y];
    });
    let path = 'M -200 -5 L ' + coast[0].join(' ');
    for (let i = 1; i < coast.length; i++) {
      const [x, y] = coast[i],
        [px, py] = coast[i - 1];
      path += ' Q ' + px + ' ' + py + ' ' + (px + x) / 2 + ' ' + (py + y) / 2;
    }
    return path + ' L 125 109 L -200 109 Z';
  });
  return (
    <div className="room-wash" aria-hidden="true">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ transform: crossing % 2 ? 'scaleX(-1)' : undefined }}
      >
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={['#9e9291', '#72696c', '#363438'][i]}
            style={{ '--delay': i * 16 + 'ms' } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}
