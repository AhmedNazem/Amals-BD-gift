'use client';
import { useMemo } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Artwork, Language } from '@amal/shared';
import type { Room } from '@/lib/journey';
import { galleryFrameSpacing, walkingSpeed } from '@/lib/scene-motion';
import { Glazing, usePaintingTexture } from './framing';
import { Nameplate, nameplate } from './nameplate';
import { pick } from '@/lib/locale';
import type { SceneProps } from './scene';
import type { RuntimeRef } from './types';

type Placement = { position: [number, number, number]; rotation: number; width: number; height: number };
export function placement(art: Artwork, index: number, room: Room, roomWidth = 1, extra = 0): Placement {
  const ratio = art.image.width / art.image.height;
  const height = Math.min(3.1, 3.2 / ratio);
  const width = height * ratio;
  if (room === 'gallery')
    return { position: [index * galleryFrameSpacing, 3.05 + (index % 2 ? .28 : 0), -1.2], rotation: 0, width, height };
  if(index===0) return {position:[-.35*roomWidth,3.25,-8.24-extra],rotation:0,width:width*Math.min(1,roomWidth*1.45),height:height*Math.min(1,roomWidth*1.45)};
  const side = index % 2 === 0 ? -1 : 1;
  return {
    position: [side * 4.76 * roomWidth, 2.7, (index%2?1.1:-1.2) - Math.floor(index / 2) * 4.8],
    rotation: side === -1 ? Math.PI / 2 : -Math.PI / 2,
    width,
    height,
  };
}
export function Frame({
  extra,
  art,
  index,
  room,
  onSelect,
  roomWidth,
  runtime,
  reduced,
  lang,
}: {
  art: Artwork;
  index: number;
  room: Room;
  onSelect: SceneProps['onSelect'];
  extra: number;
  roomWidth: number;
  runtime: RuntimeRef;
  reduced: boolean;
  lang: Language;
}) {
  const wave = useMemo(() => ({ strength: { value: 0 }, phase: { value: 0 } }), []);
  useFrame((_, dt) => {
    const moving = room === 'gallery' && !reduced ? Math.min(runtime.current.velocity / walkingSpeed(room), 1) : 0;
    wave.strength.value = THREE.MathUtils.damp(wave.strength.value, moving, 5, dt);
    wave.phase.value += Math.min(dt, 0.05) * 2.7;
  });
  const refraction = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.walkStrength = wave.strength;
      shader.uniforms.wavePhase = wave.phase;
      shader.fragmentShader =
        'uniform float walkStrength; uniform float wavePhase;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      vec2 p=vMapUv-vec2(.48,.51);
      float ring=sin(length(p*vec2(1.,1.35))*35.-wavePhase)*cos((p.x-p.y)*12.+wavePhase*.32);
      vec2 bend=walkStrength*.002*ring*normalize(p+vec2(.0001))*(1.-smoothstep(.14,.51,length(p)));
      vec2 uv=clamp(vMapUv+bend,0.,1.);
      vec4 colorSample=texture2D(map,uv);

      diffuseColor*=colorSample;`,
        );
    },
    [wave],
  );
  const texture = usePaintingTexture(art.image.texture);
  const p = placement(art, index, room, roomWidth, extra);
  return (
    <group position={p.position} rotation={[0, p.rotation, 0]}>
      <mesh
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta > 8) return;
          onSelect(art.slug, `painting-${art.slug}`);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <boxGeometry args={[p.width + 0.48, p.height + 0.48, 0.12]} />
        <meshStandardMaterial color="#35333a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[p.width + 0.33, p.height + 0.33]} />
        <meshStandardMaterial color="#eae8e9" />
      </mesh>
      <mesh
        position={[0, 0, 0.075]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 8) return;
          onSelect(art.slug, `painting-${art.slug}`);
        }}
      >
        <planeGeometry args={[p.width, p.height]} />
        <meshBasicMaterial map={texture} toneMapped={false} onBeforeCompile={refraction} />
      </mesh>
      <Glazing width={p.width+.33} height={p.height+.33} depth={.086}/>
      <Nameplate title={pick(lang, art.title, art.titleAr)} lang={lang} y={-p.height / 2 - nameplate.drop} />
    </group>
  );
}
