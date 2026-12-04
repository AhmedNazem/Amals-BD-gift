'use client';
import { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { arcStart, atArc, exitAngle } from '@/lib/crescent';

export const end = exitAngle + 0.065,
  height = 3.65;
export const vertex = `
varying vec2 tex; varying vec3 world;
void main(){tex=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}
`;
const wallFragment = `
uniform sampler2D stone; uniform float facing;
varying vec2 tex; varying vec3 world;
void main(){
  vec3 c=texture2D(stone,vec2(.11+.78*abs(fract(tex.x*1.5)*2.-1.),tex.y)).rgb;
  float lum=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(lum),c,.70);
  float wash=.78+.19*sin(tex.x*15.+.5)+.08*cos(tex.x*26.-.8);
  float daylight=exp(-7.*(1.-tex.x));
  c*=wash*mix(.76,1.,facing)+.24*daylight;
  float h=1.-tex.y;
  c+=vec3(.39,.32,.23)*exp(-h*15.)*(.6+.4*facing);
  c=mix(c,vec3(1.,.89,.68),.92*(1.-smoothstep(.002,.008,abs(h-.008))));
  c*=.88+.12*smoothstep(0.,.16,tex.y);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
function wallStrip(r: number) {
  const xyz: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 96; i++) {
    const f = i / 96,
      p = atArc(arcStart + (end - arcStart) * f, r);
    xyz.push(p.x, 0, p.z, p.x, height, p.z);
    uv.push(f, 0, f, 1);
    if (i) {
      const j = i * 2;
      indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  return g;
}
export function Wall({ r, map, outside }: { r: number; map: THREE.Texture; outside: boolean }) {
  const geometry = useMemo(() => wallStrip(r), [r]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({ stone: { value: map }, facing: { value: outside ? 1 : 0 } }),
    [map, outside],
  );
  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={wallFragment}
        uniforms={uniforms}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
