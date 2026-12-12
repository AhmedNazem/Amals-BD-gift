'use client';
import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import type { RoomLayout } from '@amal/shared';
import { Flowers } from './flowers';
import { StageEdge, stageToe } from './stage-edge';
import { galleryFrameSpacing, strideLength } from '@/lib/scene-motion';
import type { RuntimeRef } from './types';

type Finish = 'atelier'|'plaster'|'oak'|'drawers'|'window'|'court'|'stone';
export function FinishMaterial({finish, u=1, v=1, tint='#ffffff', offset=0}:{finish:Finish;u?:number;v?:number;tint?:string;offset?:number}) {
  const source=useTexture('/rooms/'+finish+'.webp');
  const map=useMemo(()=>{
    const t=source.clone(); t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=finish==='plaster'||finish==='oak'||finish==='stone'?THREE.MirroredRepeatWrapping:THREE.RepeatWrapping; t.repeat.set(u,v); t.offset.set(offset,0); t.anisotropy=4;t.needsUpdate=true;return t;
  },[source,u,v,finish,offset]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <meshBasicMaterial map={map} color={tint} toneMapped={false}/>;
}
function Panel({p,s,turn=0,finish,u=1,v=1,tint}:{p:[number,number,number];s:[number,number];turn?:number;finish:Finish;u?:number;v?:number;tint?:string}) {
  return <mesh position={p} rotation-y={turn}><planeGeometry args={s}/><FinishMaterial finish={finish} u={u} v={v} tint={tint}/></mesh>;
}
function Beam({
  p,
  s,
  color = '#5b5656',
}: {
  p: [number, number, number];
  s: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={p} receiveShadow>
      <boxGeometry args={s} />
      {s.some(n=>n>4)?<FinishMaterial finish="oak" u={2} tint="#ac9e8c"/>:<meshStandardMaterial color={color} roughness={0.82}/>}
    </mesh>
  );
}
export function Atrium({ extension,plan }: { extension: number;plan:RoomLayout }) {
  const back=-8.36-extension, length=11-back, mid=(11+back)/2;
  return <group>
    <Panel p={[0,3.45,back]} s={[10,6.9]} finish="atelier"/>
    {[-1,1].map(side=><group key={side}>
      <Panel p={[side*4.85,3.45,mid]} s={[length,6.9]} turn={-side*Math.PI/2} finish="plaster" u={length/7} v={1} tint={side===1?'#dbcec2':'#ede4d7'}/>
      <Beam p={[side*4.8,.12,mid]} s={[.12,.24,length]} color="#443a32"/>
      <Beam p={[side*4.74,5.66,mid]} s={[.2,.22,length]} color="#504238"/>
    </group>)}
    <mesh position={[0,5.88,mid]} rotation-x={Math.PI/2}><planeGeometry args={[9.7,length]}/><FinishMaterial finish="plaster" u={2} v={2} tint="#b6a99a"/></mesh>
    {[back+1.3,back+5.9,back+10.5,back+15.1].map(z=><Beam key={z} p={[0,5.61,z]} s={[9.7,.26,.19]} color="#514338"/>)}
    <Panel p={[-4.77,3.16,-.1]} s={[6.35,3.65]} turn={Math.PI/2} finish="window"/>
    <group position={[plan.cabinetX,0,plan.cabinetZ]} rotation-y={plan.turned?Math.PI/2:0}>
      <mesh position={[0,.007,0]} rotation-x={-Math.PI/2}>
        <planeGeometry args={[3.1,1.45]}/>
        <shaderMaterial transparent depthWrite={false} vertexShader={'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
          fragmentShader={'varying vec2 p;void main(){vec2 edge=smoothstep(vec2(0.),vec2(.16,.22),min(p,1.-p));gl_FragColor=vec4(.08,.06,.05,.39*edge.x*edge.y);}'}/>
      </mesh>
      <mesh position={[0,.455,0]}><boxGeometry args={[2.45,.91,.92]}/><FinishMaterial finish="oak" tint="#a39888"/></mesh>
      <Panel p={[0,.48,.465]} s={[2.39,.8]} finish="drawers"/>
      <mesh position={[0,.945,0]}><boxGeometry args={[2.52,.075,.98]}/><FinishMaterial finish="oak"/></mesh>
      <group position={[-.52,1.003,.07]} rotation-y={-.19}>
        <Beam p={[0,0,0]} s={[.69,.038,.44]} color="#4a413a"/>
        <Beam p={[0,.022,0]} s={[.65,.024,.42]} color="#dfcfaf"/>
        <Beam p={[.12,.046,.06]} s={[.34,.012,.013]} color="#51453b"/>
      </group>
      <Flowers position={[.72,.985,0]} scale={plan.roseScale}/>
    </group>
    <mesh position={[-1.5,.002,-2.15]} rotation={[-Math.PI/2,0,-.35]}>
      <planeGeometry args={[5,3.1]}/>
      <shaderMaterial transparent depthWrite={false} vertexShader={'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}
        fragmentShader={'varying vec2 p;void main(){vec2 e=min(p,1.-p);float edge=smoothstep(0.,.09,min(e.x,e.y));vec2 q=abs(fract(vec2(p.x*8.+p.y*4.,p.x*8.-p.y*4.))-.5);float lead=smoothstep(.015,.09,min(q.x,q.y));gl_FragColor=vec4(1.,.89,.69,.17*edge*lead);}'}/>
    </mesh>
  </group>;
}
/** The low stone stage the court's paintings stand above, set against a wall whose face is at z = back. */
export function StoneStage({x,length,back}:{x:number;length:number;back:number}) {
  const baseHeight=.35, capThickness=.05, u=length/3;
  return <group>
    <mesh position={[x,(stageToe+baseHeight)/2,back+.48]}><boxGeometry args={[length,baseHeight-stageToe,.54]}/><FinishMaterial finish="stone" u={u}/></mesh>
    <mesh position={[x,baseHeight+capThickness/2,back+.485]}><boxGeometry args={[length,capThickness,.61]}/><FinishMaterial finish="stone" u={u} tint="#eee3d3"/></mesh>
    <StageEdge x={x} length={length} front={back+.75} height={baseHeight} depth={.54}/>
  </group>;
}
export function StoneCourt({count,wall}:{count:number;wall:number}) {
  const bays=Math.max(1,count)+12;
  return <group>
    <Panel p={[wall/2,3.65,-1.47]} s={[bays * galleryFrameSpacing,7.3]} finish="court" u={bays}/>
    <StoneStage x={wall/2} length={wall+10} back={-1.47}/>
    <Flowers position={[-2.35,.41,-1]} scale={.22} foliage/>
    <Flowers position={[wall+2.25,.41,-1]} scale={.24}/>
  </group>;
}

const steps = 24;
export function Footprints({ runtime, room }: { runtime: RuntimeRef; room: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null),
    state = useRef({ x: NaN, z: NaN, distance: 0, side: 1, index: 0, room: '' }),
    dummy = useMemo(() => new THREE.Object3D(), []);
  const ages = useMemo(() => new Float32Array(steps).fill(10), []),
    points = useMemo(() => Array.from({ length: steps }, () => ({ x: 0, z: 0, yaw: 0 })), []);
  useFrame((_, dt) => {
    if (!mesh.current) return;
    const r = runtime.current,
      p = state.current;
    const distance = Math.hypot(r.pose.x - p.x, r.pose.z - p.z);
    if (p.room !== room || !Number.isFinite(distance) || distance > 1) {
      ages.fill(10);
      p.distance = 0;
      p.room = room;
    } else p.distance += distance;
    if (p.distance >= strideLength(r.room, r.velocity) && r.velocity > 0.1) {
      p.distance = 0;
      p.side *= -1;
      const i = p.index++ % steps;
      points[i] = {
        x: r.pose.x + Math.cos(r.facing) * 0.087 * p.side,
        z: r.pose.z - Math.sin(r.facing) * 0.087 * p.side,
        yaw: r.facing,
      };
      ages[i] = 0;
    }
    p.x = r.pose.x;
    p.z = r.pose.z;
    for (let i = 0; i < steps; i++) {
      ages[i] += dt;
      const a = Math.max(0, 1 - ages[i] / 3.3),
        pt = points[i];
      dummy.position.set(pt.x, 0.006, pt.z);
      dummy.rotation.set(-Math.PI / 2, 0, -pt.yaw);
      dummy.scale.set(0.063 * a, 0.127 * a, a);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, steps]} frustumCulled={false}>
      <circleGeometry args={[1, 14]} />
      <meshBasicMaterial color="#524b4b" transparent opacity={0.25} depthWrite={false} />
    </instancedMesh>
  );
}
