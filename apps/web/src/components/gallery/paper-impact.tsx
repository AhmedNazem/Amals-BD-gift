import type { CSSProperties } from 'react';
import { revealTiming } from '@amal/shared/reveal';

export function PaperImpact({ mode, x, y, duration }: {
  mode: 'none' | 'drop' | 'petals' | 'glow'; x: number; y: number; duration: number;
}) {
  if (mode === 'none') return null;
  const style = { transformOrigin: `${x}px ${y}px`, animationDuration: `${.72 * duration / revealTiming.default}s` } as CSSProperties;
  if (mode === 'glow') return <circle className="paper-glow" cx={x} cy={y} r="3" fill="#dac39d" style={style} aria-hidden="true" />;
  if (mode === 'petals') return <g className="paper-petals" aria-hidden="true">
    {[[32,25],[67,46],[38,74]].map(([cx,cy], index) => <ellipse key={index} cx={cx} cy={cy} rx=".6" ry="1.15" fill="#d8b9c3"
      style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: `${duration * .22}s`, animationDelay: `${duration * index * .055}s` }} />)}
  </g>;
  return <g className="paper-impact" style={style} aria-hidden="true"><ellipse cx={x} cy={y} rx=".55" ry=".77" fill="#d7cbb3" /></g>;
}
