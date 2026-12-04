import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function arrangement(foliage: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  const add = (shape: THREE.BufferGeometry, tint: string) => {
    const color = new THREE.Color(tint);
    const colors = new Float32Array(shape.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    shape.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(shape);
  };
  for (let k = 0; k < 5; k++) {
    const angle = k * 2.4;
    const radius = 0.19 + (k % 3) * 0.1;
    const top = new THREE.Vector3(Math.cos(angle) * radius, 1.5 + (k % 3) * 0.22, Math.sin(angle) * radius);
    const root = new THREE.Vector3(top.x * 0.1, 0.23, top.z * 0.1);
    const middle = new THREE.Vector3(top.x * 0.2, 1.25, top.z * 0.2);
    const branch = new THREE.QuadraticBezierCurve3(root, middle, top);
    add(new THREE.TubeGeometry(branch, 10, 0.012, 5, false), '#485746');
    for (let j = 0; j < (foliage ? 7 : 3); j++) {
      const pt = branch.getPoint(0.52 + j * (foliage ? 0.064 : 0.11));
      const yaw = angle + j * Math.PI * 0.86;
      const leaf = new THREE.SphereGeometry(1, 7, 4)
        .scale(0.07, 0.21, 0.025)
        .rotateZ(-0.7)
        .translate(0.095, 0.13, 0)
        .rotateY(yaw)
        .translate(pt.x, pt.y, pt.z);
      add(leaf, j % 2 ? '#74816a' : '#526650');
    }
    if (!foliage) {
      for (let j = 0; j < 7; j++) {
        const petal = new THREE.SphereGeometry(1, 8, 5)
          .scale(0.068, 0.098, 0.036)
          .rotateX(0.7)
          .translate(0, 0.04, 0.059)
          .rotateY((j * Math.PI * 2) / 7)
          .translate(top.x, top.y, top.z);
        add(petal, k % 2 ? '#ddc2b5' : '#c38b86');
      }
      add(new THREE.SphereGeometry(0.048, 8, 6).translate(top.x, top.y + 0.087, top.z), '#a17e48');
    }
  }
  const geometry = mergeGeometries(parts)!;
  parts.forEach((part) => part.dispose());
  return geometry;
}

export function Flowers({
  position,
  scale,
  foliage = false,
}: {
  position: [number, number, number];
  scale: number;
  foliage?: boolean;
}) {
  const flowers = useMemo(() => arrangement(foliage), [foliage]);
  const vessel = useMemo(() => {
    const profile = foliage
      ? [
          [0.17, 0],
          [0.23, 0.035],
          [0.33, 0.23],
          [0.28, 0.58],
          [0.15, 0.76],
          [0.14, 0.86],
          [0.17, 0.89],
          [0.137, 0.89],
        ]
      : [
          [0.19, 0],
          [0.26, 0.035],
          [0.27, 0.16],
          [0.31, 0.45],
          [0.22, 0.69],
          [0.19, 0.74],
          [0.2, 0.78],
          [0.167, 0.78],
        ];
    const shape = new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      48,
    );
    const pos = shape.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      const flute = 1 + 0.048 * Math.cos(12 * Math.atan2(x, z));
      pos.setXYZ(i, x * flute, pos.getY(i), z * flute);
    }
    shape.computeVertexNormals();
    return shape;
  }, [foliage]);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={flowers} castShadow>
        <meshStandardMaterial vertexColors roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.277, 0.218, 0.48, 36]} />
        <meshStandardMaterial
          color="#83a49e"
          transparent
          opacity={0.48}
          roughness={0.16}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={vessel} castShadow renderOrder={1}>
        <meshStandardMaterial
          color={foliage ? '#a39a84' : '#97a8a2'}
          transparent
          opacity={0.64}
          roughness={0.22}
          metalness={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
