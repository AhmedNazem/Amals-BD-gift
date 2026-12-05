'use client';
import { useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { atArc, exitAngle, passageLength, inner, outer } from '@/lib/crescent';
import { height } from './crescent-wall';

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
export function CrescentPortal({wallMap, floorMap, onDown, onFloor}: {
  wallMap: THREE.Texture;
  floorMap: THREE.Texture;
  onDown: (event: ThreeEvent<PointerEvent>) => void;
  onFloor: (event: ThreeEvent<MouseEvent>, passage?: boolean) => void;
}) {
  const portalAngle = exitAngle;
  const reveal = useMemo(() => portalProfile(.025), []);
  const surround = useMemo(() => portalProfile(0), []);
  const mouth = atArc(portalAngle, (outer + inner) / 2);
  return (
      <group position={[mouth.x, 0, mouth.z]} rotation-y={-portalAngle}>
        <mesh position-z={-passageLength}>
          <extrudeGeometry args={[reveal, { depth: passageLength + .05, bevelEnabled: false, curveSegments: 16 }]}/>
          <meshStandardMaterial map={wallMap} color="#eadcc7" roughness={.78}/>
        </mesh>
        <mesh position-z={.056}>
          <extrudeGeometry args={[surround, { depth: .07, bevelEnabled: true, bevelThickness: .009, bevelSize: .009, bevelSegments: 2, curveSegments: 16 }]}/>
          <meshStandardMaterial map={wallMap} color="#e2c8a4" metalness={.12} roughness={.49}/>
        </mesh>
        <mesh position={[0,.005,-3.5]} rotation-x={-Math.PI/2} onPointerDown={onDown} onClick={(e) => { e.stopPropagation(); onFloor(e, true); }}>
          <planeGeometry args={[6.8,7.2]}/>
          <meshStandardMaterial map={floorMap} color="#e8dfcf"/>
        </mesh>
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * 3.36, height / 2, -5.1]}>
            <boxGeometry args={[.12, height, 4.2]}/>
            <meshStandardMaterial map={wallMap} color="#cabfae" roughness={.86}/>
          </mesh>
        ))}
        <mesh position={[0, height / 2, -7.15]}>
          <boxGeometry args={[6.85, height, .14]}/>
          <meshStandardMaterial map={wallMap} color="#d6cec0"/>
        </mesh>
        <mesh position={[0, .17, -6.72]}>
          <boxGeometry args={[6.7, .34, .7]}/>
          <meshStandardMaterial map={floorMap} color="#aea396"/>
        </mesh>
        <pointLight position={[-1.4, 3.5, -4.8]} intensity={20} distance={8} color="#fff1d8"/>
      </group>
  );
}
