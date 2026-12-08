import { revealFocusSlices, type RevealFocusWarp } from '@amal/shared/reveal-focus';

export function PaperFlowMap({ map, filter, warp, onReady, onFailure }: {
  map:string; filter:string; warp:RevealFocusWarp|null; onReady:()=>void; onFailure:()=>void;
}) {
  if (!warp) return <image href={map} width="100" height="100" filter={filter} onLoad={onReady} onError={onFailure} />;
  return <g filter={filter} data-focus-map="true">
    {revealFocusSlices(warp.from,warp.to).map((slice,index) => <svg key={index} {...slice} preserveAspectRatio="none" overflow="hidden">
      <image href={map} width="100" height="100" onLoad={index === 0 ? onReady : undefined} onError={onFailure}/>
    </svg>)}
  </g>;
}
