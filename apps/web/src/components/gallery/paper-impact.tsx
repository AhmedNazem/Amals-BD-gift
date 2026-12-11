import type { CSSProperties } from 'react';
import { revealTiming } from '@amal/shared/reveal';
import { remapRevealPoint, type RevealFocusWarp } from '@amal/shared/reveal-focus';

export function PaperImpact({ mode, x, y, duration, warp, accent }: {
  mode: 'none' | 'drop' | 'petals' | 'glow'; x: number; y: number; duration: number; warp?:RevealFocusWarp|null;
  /** The artist's accent colour; without one each impact keeps its own. */
  accent?: string | null;
}) {
  if (mode === 'none') return null;
  const style = { transformOrigin: `${x}px ${y}px`, animationDuration: `${.72 * duration / revealTiming.default}s`,
    ...(warp ? {'--paper-fall':`${-(y+8)}px`} : {}) } as CSSProperties;
  if (mode === 'glow') return <circle className="paper-glow" cx={x} cy={y} r="3" fill={accent ?? "#dac39d"} style={style} aria-hidden="true" />;
  if (mode === 'petals') return <g className="paper-petals" aria-hidden="true">
    {[[32,25],[67,46],[38,74]].map(([x,y]) => warp ? remapRevealPoint({x:x/100,y:y/100},warp.from,warp.to) : {x:x/100,y:y/100}).map((point,index) =>
      <ellipse key={index} cx={point.x*100} cy={point.y*100} rx=".6" ry="1.15" fill={accent ?? "#d8b9c3"}
        style={{ transformOrigin: `${point.x*100}px ${point.y*100}px`, animationDuration: `${duration*.22}s`, animationDelay: `${duration*index*.055}s` }} />)}
  </g>;
  return <g className="paper-impact" style={style} aria-hidden="true"><ellipse cx={x} cy={y} rx=".55" ry=".77" fill={accent ?? "#d7cbb3"} /></g>;
}
