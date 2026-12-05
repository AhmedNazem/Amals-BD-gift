'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { Artwork } from '@amal/shared';

export function GinkgoPreview({ art, alt }: { art: Artwork; alt: string }) {
  const id = useId();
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
    <svg className="ginkgo-preview" viewBox="0 0 100 100" role="img" aria-label={alt}>
      {!finished && <defs>
        <filter id={id + '-wash'} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 0 0 0 0"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="14" intercept="-14">
              <animate ref={sweep} attributeName="intercept" begin="indefinite" dur="3.4s"
                values="-14;-14;-10;-5;1" keyTimes="0;.14;.40;.68;1" fill="freeze"/>
            </feFuncA>
          </feComponentTransfer>
        </filter>
        <mask id={id + '-ink'} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <image href="/reveals/ginkgo-arrival.png" width="100" height="100"
            filter={`url(#${id}-wash)`} onLoad={() => setReady(true)} onError={() => setFinished(true)}/>
        </mask>
      </defs>}
      <image className="ginkgo-paper" href={art.image.detail} width="100" height="100"
        preserveAspectRatio="xMidYMid meet" mask={finished ? undefined : `url(#${id}-ink)`}/>
      {ready && !finished && <g className="ginkgo-impact" aria-hidden="true">
        <ellipse cx="50" cy="61" rx=".55" ry=".77" fill="#d7cbb3"/>
      </g>}
    </svg>
  );
}
