'use client';
import type { Artwork } from '@amal/shared';
import { useEffect, useMemo } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { center, inner, outer } from '@/lib/crescent';

import { height, vertex, Wall } from './crescent-wall';
import { CrescentPortal } from './crescent-portal';

const floorShader = {
  uniforms: {
    tDiffuse: { value: null },
    textureMatrix: { value: new THREE.Matrix4() },
    color: { value: new THREE.Color() },
    stone: { value: null },
  },
  vertexShader: `uniform mat4 textureMatrix;varying vec4 reflection;varying vec3 world;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;reflection=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse,stone;varying vec4 reflection;varying vec3 world;
 void main(){
 vec2 pos=world.xz-vec2(6.2,4.1);float r=length(pos);
 vec2 uv=world.xz/3.7;
 vec3 raw=texture2D(stone,uv).rgb;
 float l=dot(raw,vec3(.2126,.7152,.0722));
 vec3 base=mix(vec3(l),raw,.58);
 float gap=min(abs(r-${outer.toFixed(2)}),abs(r-${inner.toFixed(2)}));
 float contact=.72+.28*smoothstep(0.,.55,gap);
 float ang=atan(-pos.y,-pos.x);
  float band=r+.55*sin(ang*3.-.7);
 float skylight=exp(-pow((band-5.85)/.98,2.));
 float pool=smoothstep(-.8,1.3,ang);
 base*=contact*(.54+.21*pool+.21*skylight);
 base+=vec3(.045,.037,.027)*skylight*(.62+.38*pool);
 vec2 q=reflection.xy/reflection.w;
 float rough=.003+.005*clamp(length(world.xz-cameraPosition.xz)/10.,0.,1.);
 vec2 shift=vec2(texture2D(stone,uv+.001).r-raw.r,raw.g-texture2D(stone,uv-.001).g)*.011;
 q+=shift;
 vec3 reflected=texture2D(tDiffuse,q).rgb*.2;
 reflected+=(texture2D(tDiffuse,q+vec2(rough,rough)).rgb+texture2D(tDiffuse,q-vec2(rough,rough)).rgb+
 texture2D(tDiffuse,q+vec2(rough,-rough)).rgb+texture2D(tDiffuse,q+vec2(-rough,rough)).rgb)*.20;
 float grazing=1.-max(0.,normalize(cameraPosition-world).y);
 gl_FragColor=vec4(mix(base,reflected, (.08+.30*pow(grazing,2.)) * (.83+.3*l)),1.);
 #include <colorspace_fragment>
 }`,
};
export const crescentMaps = ['wash', 'pavers', 'ceiling', 'shadow'].map(
  (n) => '/rooms/crescent-' + n + '.webp',
);
export function CrescentShell({
  maps,
  onDown,
  onFloor,
  low,
  art,
}: {
  art?: Artwork;
  maps: THREE.Texture[];
  onDown: (e: ThreeEvent<PointerEvent>) => void;
  onFloor: (e: ThreeEvent<MouseEvent>, passage?: boolean) => void;
  low: boolean;
}) {
  const { size } = useThree();
  const small = size.width < 700 || low;
  const floor = useMemo(() => {
    const obj = new Reflector(new THREE.PlaneGeometry(45, 45), {
      textureWidth: small ? 256 : 512,
      textureHeight: small ? 256 : 512,
      clipBias: 0.003,
      multisample: 0,
      shader: floorShader,
    });
    (obj.material as THREE.ShaderMaterial).uniforms.stone.value = maps[1];
    obj.getRenderTarget().texture.type = THREE.UnsignedByteType;
    obj.rotation.x = -Math.PI / 2;
    obj.position.set(center.x, -0.008, center.z);
    const render = obj.onBeforeRender.bind(obj);
    let next = 0, lastUpdate = -Infinity;
    const lastView = new THREE.Matrix4();
    obj.onBeforeRender = (...args) => {
      const now = performance.now();
      if (now < next) return;
      const view=args[2].matrixWorld;
      const still=view.elements.every((v,i)=>Math.abs(v-lastView.elements[i])<.0001);
      if(still && now-lastUpdate<750)return;
      lastUpdate=now;
      lastView.copy(view);
      next = now + (small ? 92 : 54);
      render(...args);
    };
    return obj;
  }, [small, maps[1]]);
  useEffect(
    () => () => {
      floor.geometry.dispose();
      floor.dispose();
    },
    [floor],
  );
  const ceiling = useMemo(() => ({ stone: { value: maps[2] } }), [maps[2]]);
  return (
    <>
      <Wall r={outer} map={maps[0]} outside />
      <Wall r={inner} map={maps[0]} outside={false} />
      <mesh position={[center.x, height, center.z]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[35, 35]} />
        <shaderMaterial
          uniforms={ceiling}
          vertexShader={vertex}
          fragmentShader={`uniform sampler2D stone;varying vec2 tex;varying vec3 world;
    void main(){float r=length(world.xz-vec2(6.2,4.1));float edge=min(abs(r-${outer}),abs(r-${inner}));vec3 c=texture2D(stone,world.xz*.32).rgb*.70;
    c+=vec3(.45,.31,.14)*exp(-edge*4.4);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}
        />
      </mesh>
      <CrescentPortal art={art} wallMap={maps[0]} floorMap={maps[1]} onDown={onDown} onFloor={onFloor}/>
      <primitive object={floor} onPointerDown={onDown} onClick={onFloor} />
    </>
  );
}
