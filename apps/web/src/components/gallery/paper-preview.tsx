'use client';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { Artwork } from '@amal/shared';
import { revealDuration } from '@amal/shared/reveal';
import { revealPresentation } from './reveal-presentation';
import { PaperImpact } from './paper-impact';

export function PaperPreview({ art, alt }: { art: Artwork; alt: string }) {
  const id = useId();
  const presentation = revealPresentation(art);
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
    <svg className="paper-preview" data-motif={art.motif} data-reveal-preset={presentation.id} role="img" aria-label={alt}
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
                values={presentation.values} keyTimes={presentation.keyTimes} fill="freeze"/>
            </feFuncA>
          </feComponentTransfer>
        </filter>
        <mask id={id + '-ink'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <image href={presentation.map} width="100" height="100"
            filter={`url(#${id}-wash)`} onLoad={() => setReady(true)} onError={() => setFinished(true)}/>
        </mask>
      </defs>}
      <g mask={`url(#${id}-deckle)`}>
      <image className="paper-art" href={art.image.detail} width="100" height="100"
        preserveAspectRatio="none" mask={finished ? undefined : `url(#${id}-ink)`}/>
      </g>
      {ready && !finished && <PaperImpact mode={presentation.impact} x={presentation.x} y={presentation.y} duration={duration} />}
    </svg>
  );
}
