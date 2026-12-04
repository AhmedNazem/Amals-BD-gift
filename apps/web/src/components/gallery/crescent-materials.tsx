'use client';
import { useEffect, useMemo } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { arcStart, atArc, center, exitAngle, inner, outer } from '@/lib/crescent';

const end = exitAngle + 0.065,
  height = 3.65;
const vertex = `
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
function Wall({ r, map, outside }: { r: number; map: THREE.Texture; outside: boolean }) {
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
export const crescentMaps = ['wash', 'pavers', 'ceiling', 'passage', 'shadow'].map(
  (n) => '/rooms/crescent-' + n + '.webp',
);
function portalProfile(inset: number) {
  const half = 2.16 - inset;
  const spring = 2.55;
  const crown = 3.27 - inset;
  const profile = new THREE.Shape();
  profile.moveTo(-2.26, 0);
  profile.lineTo(-half, 0);
  profile.lineTo(-half, spring);
  profile.quadraticCurveTo(-half, crown, -half + .74, crown);
  profile.lineTo(half - .74, crown);
  profile.quadraticCurveTo(half, crown, half, spring);
  profile.lineTo(half, 0);
  profile.lineTo(2.26, 0);
  profile.lineTo(2.26, height);
  profile.lineTo(-2.26, height);
  profile.closePath();
  return profile;
}
export function CrescentShell({
  maps,
  onDown,
  onFloor,
  low,
}: {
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
  const portalAngle = exitAngle - .035;
  const reveal = useMemo(() => portalProfile(.025), []);
  const surround = useMemo(() => portalProfile(0), []);
  const mouth = atArc(portalAngle, (outer + inner) / 2);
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
      <group position={[mouth.x, 0, mouth.z]} rotation-y={-portalAngle}>
        <mesh position-z={-3.22}>
          <extrudeGeometry args={[reveal, { depth: 3.27, bevelEnabled: false, curveSegments: 16 }]}/>
          <meshStandardMaterial map={maps[0]} color="#eadcc7" roughness={.78}/>
        </mesh>
        <mesh position-z={.056}>
          <extrudeGeometry args={[surround, { depth: .07, bevelEnabled: true, bevelThickness: .009, bevelSize: .009, bevelSegments: 2, curveSegments: 16 }]}/>
          <meshStandardMaterial map={maps[0]} color="#e2c8a4" metalness={.12} roughness={.49}/>
        </mesh>
        <mesh position={[0,.005,-1.56]} rotation-x={-Math.PI/2} onPointerDown={onDown} onClick={(e) => { e.stopPropagation(); onFloor(e, true); }}>
          <planeGeometry args={[4.5,3.4]}/>
          <meshStandardMaterial map={maps[1]} color="#e8dfcf"/>
        </mesh>
        <mesh position={[0,height/2,-3.2]}>
          <planeGeometry args={[4.5,height]}/>
          <meshBasicMaterial map={maps[3]} toneMapped={false}/>
        </mesh>
      </group>
      <primitive object={floor} onPointerDown={onDown} onClick={onFloor} />
    </>
  );
}



