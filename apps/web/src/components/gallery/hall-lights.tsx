'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const white = new THREE.Color('#ffffff');
const morning = { ambient: new THREE.Color('#ffe3c2'), sun: new THREE.Color('#ffd29e') };
const seconds = 7;

// The hall's walls, floor and ceiling are unlit, so the morning is a colour grade laid over the finished picture:
// multiplied, so it warms without haze, warmest toward the lit ceiling.
const grade = {
  vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform float warmth;varying float y;
    void main(){vec3 warm=mix(vec3(1.,.972,.92),vec3(1.,.895,.74),smoothstep(.35,1.,y));
    gl_FragColor=vec4(mix(vec3(1.),warm,warmth),1.);}`,
};

/** The hall's light. On her birthday it warms slowly, like a morning sun, once she arrives; at once with reduced motion. */
export function HallLights({ warm, reduced }: { warm: boolean; reduced: boolean }) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const warmth = useRef(0);
  const grading = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ warmth: { value: 0 } }), []);
  useFrame((_, delta) => {
    if (!warm || warmth.current >= 1 || !ambient.current || !sun.current || !grading.current) return;
    warmth.current = reduced ? 1 : Math.min(1, warmth.current + Math.min(delta, 0.1) / seconds);
    const k = THREE.MathUtils.smootherstep(warmth.current, 0, 1);
    grading.current.uniforms.warmth.value = k;
    ambient.current.color.lerpColors(white, morning.ambient, k);
    ambient.current.intensity = 1.1 + 0.06 * k;
    sun.current.color.lerpColors(white, morning.sun, k);
    sun.current.intensity = 1.8 + 0.25 * k;
  });
  return (
    <>
      <ambientLight ref={ambient} intensity={1.1} />
      <directionalLight ref={sun} position={[0, 5, 4]} intensity={1.8} />
      {warm && (
        <mesh frustumCulled={false} renderOrder={1000} raycast={() => null}>
          <planeGeometry args={[2, 2]} />
          <shaderMaterial
            ref={grading}
            {...grade}
            uniforms={uniforms}
            transparent
            depthTest={false}
            depthWrite={false}
            blending={THREE.CustomBlending}
            blendSrc={THREE.DstColorFactor}
            blendDst={THREE.ZeroFactor}
          />
        </mesh>
      )}
    </>
  );
}
