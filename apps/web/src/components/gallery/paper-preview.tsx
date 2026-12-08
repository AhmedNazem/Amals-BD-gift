'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { Artwork } from '@amal/shared';
import { revealDuration, revealTiming } from '@amal/shared/reveal';

const motifs = {
  leaf: { map: 'ginkgo', x: 50, y: 61 },
  rose: { map: 'rose', x: 55, y: 26 },
  music: { map: 'nocturne', x: 58, y: 55 },
} as const;

export function PaperPreview({ art, alt }: { art: Artwork; alt: string }) {
  const id = useId();
  const motif = motifs[art.motif];
  const ratio = art.image.width / art.image.height;
  const duration = revealDuration(art.revealDuration);
  const sweep = useRef<SVGAnimateElement>(null);
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => { if (media.matches) setFinished(true); };
    settle();
    media.addEventListener('change', settle);
    return () => media.removeEventListener('change', settle);
  }, []);
  useEffect(() => {
    if (!ready || finished) return;
    const animation = sweep.current;
    if (!animation?.beginElement) { setFinished(true); return; }
    const finish = () => setFinished(true);
    animation.addEventListener('endEvent', finish);
    animation.beginElement();
    return () => animation.removeEventListener('endEvent', finish);
  }, [ready, finished]);
  return (
    <svg className="paper-preview" data-motif={art.motif} role="img" aria-label={alt}
      style={{ '--paper-ratio': ratio, aspectRatio: ratio } as CSSProperties}
      viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <mask id={id + '-deckle'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <image href="/reveals/deckle.png" width="100" height="100"/>
        </mask>
      </defs>
      {!finished && <defs>
        <filter id={id + '-wash'} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="14" intercept="-14">
              <animate ref={sweep} attributeName="intercept" begin="indefinite" dur={`${duration}s`}
                values="-14;-14;-10;-5;1" keyTimes="0;.14;.40;.68;1" fill="freeze"/>
            </feFuncA>
          </feComponentTransfer>
        </filter>
        <mask id={id + '-ink'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <image href={`/reveals/${motif.map}-arrival.png`} width="100" height="100"
            filter={`url(#${id}-wash)`} onLoad={() => setReady(true)} onError={() => setFinished(true)}/>
        </mask>
      </defs>}
      <g mask={`url(#${id}-deckle)`}>
      <image className="paper-art" href={art.image.detail} width="100" height="100"
        preserveAspectRatio="none" mask={finished ? undefined : `url(#${id}-ink)`}/>
      </g>
      {ready && !finished && <g style={{ transformOrigin: `${motif.x}px ${motif.y}px`,
        animationDuration: `${.72 * duration / revealTiming.default}s` }} className="paper-impact" aria-hidden="true">
        <ellipse cx={motif.x} cy={motif.y} rx=".55" ry=".77" fill="#d7cbb3"/>
      </g>}
    </svg>
  );
}
