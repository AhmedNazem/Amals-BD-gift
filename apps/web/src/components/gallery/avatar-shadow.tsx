'use client';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RuntimeRef } from './types';

type Layer = { map: THREE.Texture; geometry: THREE.BufferGeometry };
type Floor = { x: number; z: number };

const vertexShader = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// Her own frame of the atlas, read as a shape: sharp where it meets the boots, softer and fainter towards the head.
// The faint fringe the figure itself drops (its alphaTest) is dropped here too, or each layer's box would show.
const fragmentShader = `uniform sampler2D map;uniform vec2 offset;uniform float hem;varying vec2 vUv;
float body(vec2 q){return smoothstep(.06,.5,texture2D(map,q).a);}
void main(){
  vec2 t=vUv/3.+offset;
  float r=mix(.0012,.012,vUv.y);
  float a=body(t)*.2;
  for(int i=0;i<8;i++){float k=float(i)*.7853982;a+=body(t+r*vec2(cos(k),sin(k)))*.1;}
  a*=(.27-.18*vUv.y)*(1.-smoothstep(hem-.03,hem,vUv.y));
  if(a<.004)discard;
  gl_FragColor=vec4(.15,.119,.094,a);
}`;

/**
 * Her shadow, cast from the figure itself: the same bending skirt and stepping boots, the same view as she turns,
 * laid on the floor from her feet. `toward` gives its direction on the floor for where she stands.
 */
export function AvatarShadow({ layers, body, runtime, toward }: {
  layers: Layer[];
  body: RefObject<THREE.Group | null>;
  runtime: RuntimeRef;
  toward: (pose: Floor) => number;
}) {
  const shade = useRef<THREE.Group>(null);
  const materials = useMemo(() => layers.map(({ map }, row) => new THREE.ShaderMaterial({
    // map.offset is the live atlas frame the figure shows, so the shadow turns with her. The boot layers also hold
    // the legs the skirt hides; below the hem only, or the two would overlap into a darker patch.
    uniforms: { map: { value: map }, offset: { value: map.offset }, hem: { value: row === 0 ? 2 : 0.13 } },
    vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  })), [layers]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  useFrame(() => {
    const g = shade.current, figure = body.current;
    if (!g || !figure) return;
    const { pose } = runtime.current;
    g.position.set(pose.x, 0.003, pose.z);
    g.rotation.set(0, toward(pose), 0);
    // As wide as she is (mirrored with her), a little shorter than she is tall: light from above and behind.
    g.scale.set(figure.scale.x, 1, figure.scale.y * 0.74);
  });
  return (
    <group ref={shade}>
      <group rotation-x={Math.PI / 2}>
        {layers.map(({ geometry }, row) => (
          <mesh key={row} geometry={geometry} material={materials[row]} renderOrder={1} />
        ))}
      </group>
    </group>
  );
}
