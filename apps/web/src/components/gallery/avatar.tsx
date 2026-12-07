'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { footPose } from '@/lib/avatar-gait';
import type { RuntimeRef } from './types';
import { gaitIntensity, strideLength } from '@/lib/scene-motion';
import { AvatarShadow } from './avatar-shadow';

export const portraitAtlas = '/characters/rose-stride.webp';
const width = 420 / 760;
const heightForRoom = { home: 1.85, gallery: 1.74 };
const smooth = THREE.MathUtils.smoothstep;

// Signed sleeve weights follow each portrait's shoulder-to-wrist line.
function sleeveWeights(rest: Float32Array, view: number) {
  const weights = new Float32Array(rest.length / 3);
  for (let i = 0; i < weights.length; i++) {
    const x = rest[i * 3], y = rest[i * 3 + 1];
    const forearm = 1 - smooth(y, .47, .78);
    const influence = forearm * smooth(y, .39, .445);
    const left = view === 1 ? -.043 : -.112;
    const right = view === 1 ? .046 + .121 * forearm : .128;
    const weight = (center: number) => 1 - smooth(Math.abs(x - center), .018, .057);
    weights[i] = influence * (weight(right) - weight(left));
  }
  return weights;
}

export function Avatar({ runtime, reduced, shadowToward }: {
  runtime: RuntimeRef;
  reduced: boolean;
  /** Where her cast shadow points on the floor; without it she has only the soft contact shade. */
  shadowToward?: (pose: { x: number; z: number }) => number;
}) {
  const body = useRef<THREE.Group>(null);
  const ground = useRef<THREE.Mesh>(null);
  const settledView=useRef(-1);
  const gait = useRef({ phase: .25, weight: 0, gather: 0, x: NaN, z: NaN, room: '' });
  const source = useTexture(portraitAtlas);
  const layers = useMemo(() => Array.from({ length: 3 }, (_, row) => {
    const map = source.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(1 / 3, 1 / 3);
    map.offset.y = (2 - row) / 3;
    map.anisotropy = 4;
    map.needsUpdate = true;
    const geometry = new THREE.PlaneGeometry(width, 1, row === 0 ? 40 : 16, 76).translate(0, .5, 0);
    const rest = new Float32Array(geometry.attributes.position.array);
    const sleeves = row === 0 ? [0, 1, 2].map(view => sleeveWeights(rest, view)) : [];
    return { map, geometry, rest, sleeves };
  }), [source]);
  useEffect(() => () => layers.forEach(({ map, geometry }) => { map.dispose(); geometry.dispose(); }), [layers]);

  useFrame(({ camera }, dt) => {
    if (!body.current || !ground.current) return;
    const { pose, velocity, room, facing } = runtime.current;
    const group = body.current;
    const height = heightForRoom[room];
    const yaw = Math.atan2(camera.position.x - pose.x, camera.position.z - pose.z);
    const angle = facing - yaw;
    const side = Math.abs(Math.sin(angle)) > .68;
    const mirrored = side && Math.sin(angle) < 0;
    const frame = side ? 1 : Math.cos(angle) < 0 ? 2 : 0;
    const g = gait.current;
    const pace = reduced ? 0 : gaitIntensity(room, velocity);
    const stride = strideLength(room, velocity);
    const distance = Math.hypot(pose.x - g.x, pose.z - g.z);
    if (room !== g.room || !Number.isFinite(distance) || distance > 1 || reduced) {
      g.phase = .25;
      g.weight = 0;
    } else {
      g.phase = (g.phase + distance / (2 * stride)) % 1;
      g.weight = THREE.MathUtils.damp(g.weight, Math.min(1, velocity / .6), velocity > .05 ? 14 : 10, Math.min(dt, .1));
    }
    Object.assign(g, { x: pose.x, z: pose.z, room });

    ground.current.position.set(pose.x, .012, pose.z);
    ground.current.scale.setScalar(height);
    group.position.set(pose.x, 0, pose.z);
    group.rotation.set(0, yaw, 0);
    group.scale.set(mirrored ? -height : height, height, height);

    g.gather = THREE.MathUtils.damp(g.gather, !reduced && (runtime.current.keys.has('Shift') || runtime.current.gatheredWalk) ? g.weight : 0, 9, Math.min(dt,.1));
    if (g.gather < .001 && g.weight < .001 && velocity < .001) {
      if(settledView.current===frame)return;
      g.weight=0;
      settledView.current=frame;
    } else settledView.current=-1;
    const cycle = 2 * Math.PI * g.phase;
    const rise = (.007 + .009 * pace) * (1 - Math.cos(2 * cycle)) * .5 * g.weight;
    const handSwing = Math.cos(cycle - .16) * g.weight * (1 + .22 * pace);
    const wave = Math.sin(cycle - .6) * g.weight, trailing = Math.cos(cycle - .6) * g.weight;
    layers.forEach(({ map, geometry, rest, sleeves }, row) => {
      map.offset.x = frame / 3;
      const vertices = geometry.attributes.position;
      const foot = footPose((g.phase + (row === 1 ? .5 : 0)) % 1, pace);
      const sign = row === 1 ? -1 : 1;
      const sourceAnkle = side ? (row === 1 ? -.14 : .117) : sign * .024;
      const reach = foot.reach * 2 * stride / height;
      const ankleX = side ? -.02 + sign * .009 + reach * g.weight : sourceAnkle;
      const pitch = side ? foot.pitch * g.weight : 0;
      const cs = Math.cos(pitch), sn = Math.sin(pitch);
      for (let i = 0; i < vertices.count; i++) {
        const x = rest[i * 3], y = rest[i * 3 + 1];
        if (row === 0) {
          const skirt = 1 - smooth(y, .13, .63);
          const sway = (side ? .024 : .018) * (wave - skirt * .55 * trailing);
          // Let the full skirt fall over the boot collars, including on the shorter front edge.
          const frontEdge = side ? smooth(x, -.04, .13) : 0;
          const drape = skirt * (.044 + frontEdge * .041);
          const hand = sleeves[frame][i] * handSwing;
          const fold = smooth(x,-.025,.14) * skirt;
          const lift = g.gather * (.049 * fold + .028 * Math.max(0,sleeves[frame][i]));
          vertices.setXY(i, x * (1 + .065 * skirt) + g.weight * (skirt * sway + .003 * Math.sin(cycle))
            + hand * (side ? .022 : .004), y - drape + rise + lift + .009 * skirt * trailing * smooth(x,-.12,.12) + hand * (side ? .004 : .009));
        } else {
          // Keep the leather rigid. Blend into the stocking above the boot collar.
          const shin = 1 - smooth(y, .155, .25);
          const dx = x - sourceAnkle, dy = y - .058;
          const collar = smooth(y, .025, .085);
          const fullness = dx * (.08 + .22 * collar);
          const rotatedX = dx * cs - dy * sn - dx;
          const rotatedY = dx * sn + dy * cs - dy;
          const depth = side ? 0 : (frame === 2 ? 1 : -1) * .035 * reach;
          vertices.setXY(i, x + shin * (ankleX - sourceAnkle + rotatedX + fullness),
            y + shin * (g.weight * (foot.lift + depth) + rotatedY) + (1 - shin) * rise);
        }
      }
      vertices.needsUpdate = true;
    });
  });
  return <>
    <mesh ref={ground} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[.5, .22]} />
      <shaderMaterial transparent depthWrite={false}
        vertexShader={'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
        fragmentShader={'varying vec2 p; void main(){gl_FragColor=vec4(.12,.10,.13,.22*pow(max(0.,1.-dot(p,p)),2.));}'} />
    </mesh>
    {shadowToward && <AvatarShadow layers={layers} body={body} runtime={runtime} toward={shadowToward} />}
    <group ref={body}>
      {layers.map(({ geometry, map }, row) => <mesh key={row} geometry={geometry} renderOrder={row === 0 ? 3 : row}>
        <meshBasicMaterial map={map} toneMapped={false} transparent alphaTest={.035} depthWrite={false} />
      </mesh>)}
    </group>
  </>;
}
