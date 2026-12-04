'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { SceneProps } from './scene';
import { Avatar } from './avatar';
import { Footprints } from './architecture';
import { CrescentShell, crescentMaps } from './crescent-materials';
import { atArc, polar, walkArc, floorPoint, exitAngle, outer, radius } from '@/lib/crescent';
import { useCrescentMovement } from './use-crescent-movement';
import { WallPlaque } from './framing';
import { CrescentPainting } from './crescent-painting';
export { crescentMaps };

export function CrescentEntrance(props: SceneProps) {
  const { runtime, selected, paused, reduced, onDoor } = props;
  const { gl } = useThree();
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
  const works = useMemo(() => {
    const first = props.artworks.find((a) => a.id === props.settings.roomLayout?.featured);
    return (first ? [first, ...props.artworks.filter((a) => a !== first)] : props.artworks).slice(0, 3);
  }, [props.artworks, props.settings.roomLayout]);
  const cast = useCrescentMovement(props, works);
  const down = useRef({ x: 0, y: 0 });
  const door = atArc(exitAngle + 0.035, radius),
    label = atArc(-0.075, outer - 0.036);
  return (
    <>
      <color attach="background" args={[selected ? '#e7e7e9' : '#b8afa1']} />
      {!selected && (
        <>
          <ambientLight intensity={1.1} />
          <directionalLight position={[0, 5, 4]} intensity={1.8} />
          <CrescentShell
            maps={maps}
            low={gl.capabilities.maxTextureSize < 8192}
            onDown={(e) => {
              down.current = { x: e.clientX, y: e.clientY };
            }}
            onFloor={(e, passage) => {
              if (!paused && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) < 8) {
                const point = passage ? walkArc(exitAngle, polar(e.point).r) : floorPoint(e.point);
                if (point) runtime.current.moveTo = point;
              }
            }}
          />
          {works.map((art, i) => (
            <CrescentPainting
              key={art.id}
              art={art}
              index={i}
              onSelect={props.onSelect}
              near={props.nearby === art.slug}
            />
          ))}
          <group position={[label.x, 1.57, label.z]} rotation-y={Math.PI / 2 + .075}>
            <WallPlaque title={props.settings.title} statement={props.settings.statement}/>
          </group>
          <Html center position={[door.x, 1.52, door.z]}>
            <button className="door-letter" onClick={onDoor}>
              Gallery ↗
            </button>
          </Html>
          <group ref={cast}>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.62]} renderOrder={1}>
              <planeGeometry args={[0.81, 1.36]} />
              <shaderMaterial
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                uniforms={{ mask: { value: maps[4] } }}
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
