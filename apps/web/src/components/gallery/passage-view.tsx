'use client';
// The far end of the passage looks into the gallery: its niche wall, stone floor and stage, and the first painting
// hung there, so walking the passage reads as approaching the next room. The bay is only seen, never walked into:
// the room changes at the end of the passage. Until the court's stone has loaded, a plain bay stands in.
import { Suspense, type ReactNode } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';
import type { Artwork } from '@amal/shared';
import { FinishMaterial, StoneStage } from './architecture';
import { usePaintingTexture } from './framing';
import { height } from './crescent-wall';
import { courtNiches } from '@/lib/scene-motion';

type Floor = {
  onDown: (event: ThreeEvent<PointerEvent>) => void;
  onFloor: (event: ThreeEvent<MouseEvent>, passage?: boolean) => void;
};
/** The bay begins where the passage ends (its mouth is at z = 0) and closes with a wall at z = end. */
export const bayStart = -3.1;
const end = -7.15, wallFace = end + 0.07, width = 6.85, floorLength = bayStart - end;
const niches = courtNiches(width);

function BayFloor({ onDown, onFloor, children }: Floor & { children: ReactNode }) {
  return (
    <mesh position={[0, .005, (bayStart + end) / 2]} rotation-x={-Math.PI / 2} onPointerDown={onDown}
      onClick={(e) => { e.stopPropagation(); onFloor(e, true); }}>
      <planeGeometry args={[6.8, floorLength]} />
      {children}
    </mesh>
  );
}
function Walls({ side, back }: { side: ReactNode; back: ReactNode }) {
  return <>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 3.36, height / 2, -5.1]}><boxGeometry args={[.12, height, 4.2]} />{side}</mesh>)}
    <mesh position={[0, height / 2, end]}><boxGeometry args={[width, height, .14]} />{back}</mesh>
  </>;
}
function BayPainting({ art }: { art: Artwork }) {
  const texture = usePaintingTexture(art.image.texture);
  const ratio = art.image.width / art.image.height, h = Math.min(1.45, 2.1 / ratio), w = h * ratio;
  return (
    <group position={[0, 1.98, wallFace + .04]}>
      <mesh><boxGeometry args={[w + .3, h + .3, .07]} /><meshStandardMaterial color="#35333a" roughness={.78} /></mesh>
      <mesh position-z={.04}><planeGeometry args={[w + .2, h + .2]} /><meshStandardMaterial color="#eae8e9" /></mesh>
      <mesh position-z={.045}><planeGeometry args={[w, h]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
    </group>
  );
}

export function PassageView({ art, wallMap, floorMap, ...floor }: Floor & {
  art?: Artwork; wallMap: THREE.Texture; floorMap: THREE.Texture;
}) {
  const plain = <>
    <BayFloor {...floor}><meshStandardMaterial map={floorMap} color="#e8dfcf" /></BayFloor>
    <Walls side={<meshStandardMaterial map={wallMap} color="#cabfae" roughness={.86} />}
      back={<meshStandardMaterial map={wallMap} color="#d6cec0" />} />
  </>;
  return (
    <Suspense fallback={plain}>
      <BayFloor {...floor}><FinishMaterial finish="stone" u={6.8 / 5} v={floorLength / 4} /></BayFloor>
      <Walls side={<FinishMaterial finish="stone" u={4.2 / 3} v={height / 3} tint="#e2d8c9" />}
        back={<FinishMaterial finish="court" u={niches.repeat} offset={niches.offset} />} />
      <StoneStage x={0} length={6.6} back={wallFace} />
      {art && <Suspense fallback={null}><BayPainting art={art} /></Suspense>}
    </Suspense>
  );
}
