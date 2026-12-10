import { inkDrop, monogram, monogramPlace, type qrArt } from '@/lib/share-card';

/** The code as a postage stamp: its ink blooms outwards from the monogram. */
export function ShareStamp({ art, label }: { art: ReturnType<typeof qrArt>; label: string }) {
  const middle = art.size / 2;
  const place = monogramPlace(art.logo);
  return (
    <span className="share-stamp">
      <svg viewBox={`-2 -2 ${art.size + 4} ${art.size + 4}`} role="img" aria-label={label}>
        {art.dots.map((dot) => (
          <path
            key={`${dot.x}-${dot.y}`}
            className="share-dot"
            d={inkDrop(dot)}
            style={{ animationDelay: `${(1.1 + (Math.hypot(dot.x + 0.5 - middle, dot.y + 0.5 - middle) / art.size) * 1.1).toFixed(2)}s` }}
          />
        ))}
        {art.eyes.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.6} className="share-eye" />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={1} className="share-pupil" />
          </g>
        ))}
        <path d={monogram.path} transform={`translate(${place.x} ${place.y}) scale(${place.scale})`} />
      </svg>
    </span>
  );
}
