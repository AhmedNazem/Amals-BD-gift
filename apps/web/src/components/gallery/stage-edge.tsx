'use client';
// Where the court's stone stage meets the floor. The riser and the floor are near the same stone, so without help
// the step dissolves into the floor. Three quiet cues draw the edge the way a real plinth reads: a dark recessed toe
// at the floor, a tight contact shadow in front of it, and the soft shadow the cap's overhang casts on the riser.
export const stageToe = 0.035;
const vertex = 'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// Darkest against the stage (uv.y = 1), fading out across the floor or down the riser.
const shade = (strength: number, power: number) =>
  `varying vec2 p;void main(){gl_FragColor=vec4(.14,.1,.08,${strength}*pow(p.y,${power}));}`;

export function StageEdge({ x, length, front, height, depth }: {
  /** Centre of the stage along the wall, its length, the z of its riser, its full height and depth. */
  x: number; length: number; front: number; height: number; depth: number;
}) {
  const inset = 0.03;
  return <group>
    {/* The toe is set back from the riser, so it reads as a dark line rather than a stripe. */}
    <mesh position={[x, stageToe / 2, front - inset - (depth - inset) / 2]}>
      <boxGeometry args={[length, stageToe, depth - inset]} />
      <meshStandardMaterial color="#5e554c" roughness={1} />
    </mesh>
    <mesh position={[x, 0.011, front + 0.06]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[length, 0.18]} />
      <shaderMaterial transparent depthWrite={false} vertexShader={vertex} fragmentShader={shade(0.38, 1.8)} />
    </mesh>
    <mesh position={[x, height - 0.03, front + 0.001]}>
      <planeGeometry args={[length, 0.06]} />
      <shaderMaterial transparent depthWrite={false} vertexShader={vertex} fragmentShader={shade(0.26, 2.2)} />
    </mesh>
  </group>;
}
