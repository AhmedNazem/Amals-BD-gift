'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { SceneProps } from './scene';
import { entranceWorks } from '@/lib/entrance-works';
import { Avatar } from './avatar';
import { Footprints } from './architecture';
import { CrescentShell, crescentMaps } from './crescent-materials';
import { atArc, pathCoordinates, walkPath, floorPoint, outer } from '@/lib/crescent';
import { useCrescentMovement } from './use-crescent-movement';
import { useHallIntro } from './use-hall-intro';
import { WallPlaque } from './framing';
import { openArtistPlaque } from './artist-plaque';
import { CrescentPainting } from './crescent-painting';
import { HallLights } from './hall-lights';
import { useBirthday } from '@/lib/birthday';
export { crescentMaps };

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
  const works = useMemo(() => entranceWorks(props.artworks, props.settings.roomLayout).slice(0, 3),
    [props.artworks, props.settings.roomLayout]);
  const cast = useCrescentMovement(props, works);
  useHallIntro(props);
  const down = useRef({ x: 0, y: 0 });
  // On a slim (portrait) screen, judged as the camera judges it, the plaque beside the entrance falls outside the view.
  // There it hangs a little larger between the first two paintings, clear of the visitor, where she meets it walking in.
  const plaque = size.width / size.height < 0.8 ? { a: 0.62, scale: 1.3 } : { a: -0.075, scale: 1 };
  const label = atArc(plaque.a, outer - 0.036);
  const birthday = useBirthday();
  return (
    <>
      <color attach="background" args={[selected ? '#e7e7e9' : '#b8afa1']} />
      {!selected && (
        <>
          <HallLights warm={birthday} reduced={reduced} />
          <CrescentShell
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
          <group position={[label.x, 1.57, label.z]} rotation-y={Math.PI / 2 - plaque.a} scale={plaque.scale}
            onClick={(e) => { e.stopPropagation(); if (e.delta <= 8) openArtistPlaque(); }}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = ''; }}>
            <WallPlaque title={props.settings.title} statement={props.settings.statement} birthday={birthday}/>
          </group>
          <group ref={cast}>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.62]} renderOrder={1}>
              <planeGeometry args={[0.81, 1.36]} />
              <shaderMaterial
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                uniforms={{ mask: { value: maps[3] } }}
                vertexShader={
                  'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
                }
                fragmentShader={
                  'uniform sampler2D mask;varying vec2 p;void main(){float a=texture2D(mask,p).r*(.24-.15*p.y);gl_FragColor=vec4(.15,.119,.094,a);}'
                }
              />
            </mesh>
          </group>
          <Footprints runtime={runtime} room="home" />
          <Avatar runtime={runtime} reduced={reduced} />
        </>
      )}
    </>
  );
}
