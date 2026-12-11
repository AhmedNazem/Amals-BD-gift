'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { Artwork } from '@amal/shared';
import { revealDuration } from '@amal/shared/reveal';
import { revealPresentation } from './reveal-presentation';
import { PaperImpact } from './paper-impact';
import { PaperFlowMap } from './paper-flow-map';

export function PaperPreview({ art, alt, still = false }: { art: Artwork; alt: string; still?:boolean }) {
  const id = useId();
  const presentation = revealPresentation(art);
  const ratio = art.image.width / art.image.height;
  const duration = revealDuration(art.revealDuration);
  const sweep = useRef<SVGAnimateElement>(null);
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  const settled = finished || still;
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => { if (media.matches) setFinished(true); };
    settle();
    media.addEventListener('change', settle);
    return () => media.removeEventListener('change', settle);
  }, []);
  useEffect(() => {
    if (!ready || settled) return;
    const animation = sweep.current;
    if (!animation?.beginElement) { setFinished(true); return; }
    const finish = () => setFinished(true);
    animation.addEventListener('endEvent', finish);
    animation.beginElement();
    return () => animation.removeEventListener('endEvent', finish);
  }, [ready, settled]);
  return (
    <svg className="paper-preview" data-motif={art.motif} data-reveal-preset={presentation.id} role="img" aria-label={alt}
      style={{ '--paper-ratio': ratio, aspectRatio: ratio } as CSSProperties}
      viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <mask id={id + '-deckle'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <image href="/reveals/deckle.png" width="100" height="100"/>
        </mask>
      </defs>
      {!settled && <defs>
        <filter id={id + '-wash'} filterUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" colorInterpolationFilters="sRGB">
          <feColorMatrix values={presentation.matrix}/>
          <feComponentTransfer>
            <feFuncA type="linear" slope={presentation.slope} intercept={-presentation.slope}>
              <animate ref={sweep} attributeName="intercept" begin="indefinite" dur={`${duration}s`}
                values={presentation.values} keyTimes={presentation.keyTimes} fill="freeze"/>
            </feFuncA>
          </feComponentTransfer>
        </filter>
        <mask id={id + '-ink'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <PaperFlowMap map={presentation.map} filter={`url(#${id}-wash)`} warp={presentation.warp}
            onReady={() => setReady(true)} onFailure={() => setFinished(true)}/>
        </mask>
      </defs>}
      <g mask={`url(#${id}-deckle)`}>
      <image className="paper-art" href={art.image.detail} width="100" height="100"
        preserveAspectRatio="none" mask={settled ? undefined : `url(#${id}-ink)`}/>
      </g>
      {ready && !settled && <PaperImpact mode={presentation.impact} x={presentation.x} y={presentation.y} duration={duration} warp={presentation.warp} accent={presentation.accent} />}
    </svg>
  );
}
