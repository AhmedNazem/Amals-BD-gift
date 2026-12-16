'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { SceneProps } from './scene';
import { entranceWorks, hallPositions } from '@/lib/entrance-works';
import { Avatar } from './avatar';
import { Footprints } from './architecture';
import { CrescentShell, crescentMaps } from './crescent-materials';
import { atArc, pathCoordinates, walkPath, floorPoint, outer, stations } from '@/lib/crescent';
import { useCrescentMovement } from './use-crescent-movement';
import { useHallIntro } from './use-hall-intro';
import { WallPlaque } from './framing';
import { openArtistPlaque } from './artist-plaque';
import { CrescentPainting } from './crescent-painting';
import { HallLights } from './hall-lights';
import { useBirthday } from '@/lib/birthday';
import { pick } from '@/lib/locale';
export { crescentMaps };

// The hall's light falls from the ceiling's inner glow: her shadow leans the same way along the curve as before.
const shadowToward = (pose: { x: number; z: number }) => Math.PI / 2 - pathCoordinates(pose).a - 0.58;

export function CrescentEntrance(props: SceneProps) {
  const { runtime, selected, paused, reduced } = props;
  const { gl, size } = useThree();
  const textures = useTexture(crescentMaps);
  const maps = useMemo(
    () =>
      textures.map((src, i) => {
        const m = src.clone();
        m.colorSpace = THREE.SRGBColorSpace;
        if (i < 3) m.wrapS = THREE.MirroredRepeatWrapping;
        if (i === 1 || i === 2) m.wrapT = THREE.MirroredRepeatWrapping;
        m.anisotropy = 4;
        m.needsUpdate = true;
        return m;
      }),
    [textures],
  );
  useEffect(() => () => maps.forEach((m) => m.dispose()), [maps]);
  const works = useMemo(() => hallPositions(entranceWorks(props.artworks, props.settings.roomLayout)),
    [props.artworks, props.settings.roomLayout]);
  useCrescentMovement(props, works);
  useHallIntro(props);
  const down = useRef({ x: 0, y: 0 });
  // On a slim (portrait) screen, judged as the camera judges it, the plaque beside the entrance falls outside the view.
  // There it takes the second position, a little larger, where she meets it walking in; with a painting in that
  // position it hangs above the first two instead.
  const plaque = size.width / size.height < 0.8
    ? works[1] ? { a: (stations[0] + stations[1]) / 2, y: 3.08, scale: 1 } : { a: stations[1], y: 1.57, scale: 1.3 }
    : { a: -0.075, y: 1.57, scale: 1 };
  const label = atArc(plaque.a, outer - 0.036);
  const birthday = useBirthday();
  return (
    <>
      <color attach="background" args={[selected ? '#e7e7e9' : '#b8afa1']} />
      {!selected && (
        <>
          <HallLights warm={birthday} reduced={reduced} />
          <CrescentShell
            art={props.artworks[0]}
            maps={maps}
            low={gl.capabilities.maxTextureSize < 8192}
            onDown={(e) => {
              down.current = { x: e.clientX, y: e.clientY };
            }}
            onFloor={(e, passage) => {
              if (!paused && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) < 8) {
                const target = pathCoordinates(e.point);
                const point = passage ? walkPath(target.a, target.r) : floorPoint(e.point);
                if (point) runtime.current.moveTo = point;
              }
            }}
          />
          {works.map((art, i) => art && (
            <CrescentPainting
              key={art.id}
              art={art}
              index={i}
              onSelect={props.onSelect}
              near={props.nearby === art.slug}
            />
          ))}
          {/* The plaque opens as a card of her name and words, like a painting opens; a drag stays a walk. */}
          <group position={[label.x, plaque.y, label.z]} rotation-y={Math.PI / 2 - plaque.a} scale={plaque.scale}
            onClick={(e) => { e.stopPropagation(); if (e.delta <= 8) openArtistPlaque({ x: e.clientX, y: e.clientY }); }}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}>
            <WallPlaque title={pick(props.lang, props.settings.title, props.settings.titleAr)} lang={props.lang}
              statement={pick(props.lang, props.settings.statement, props.settings.statementAr)} birthday={birthday}/>
          </group>
          <Footprints runtime={runtime} room="home" />
          <Avatar runtime={runtime} reduced={reduced} shadowToward={shadowToward} />
        </>
      )}
    </>
  );
}
