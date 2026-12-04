'use client';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useTexture, useProgress, PerformanceMonitor, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Artwork, GallerySettings, Language } from '@amal/shared';
import type { Room } from '@/lib/journey';
import { CrescentEntrance, crescentMaps } from './crescent-entrance';
import { Avatar, portraitAtlas } from './avatar';
import type { RuntimeRef, Snapshot } from './types';
import { Atrium, StoneCourt, FinishMaterial, Footprints } from './architecture';
import { cabinetBounds, initialLayout, inside, routeAround } from '@/lib/room-layout';
import type { Pose } from '@/lib/journey';
import { homeExtension, menuOffset, wallEnd, isFloorReachable, walkingSpeed, travelSpeed } from '@/lib/scene-motion';
import { Glazing, usePaintingTexture } from './framing';
export function resetSceneTextures(artworks: Artwork[]) {
  useTexture.clear(portraitAtlas);
  useTexture.clear(crescentMaps);
  for(const finish of ['atelier','court','oak','plaster','drawers','window','stone'])useTexture.clear('/rooms/'+finish+'.webp');
  const urls = artworks.map((art) => art.image.texture);
  urls.forEach((url) => useTexture.clear(url));
  useTexture.clear(urls.slice(0, 3));
  for (let offset = 0; offset < urls.length; offset += 12) useTexture.clear(urls.slice(offset, offset + 12));
}
export type SceneProps = {
  artworks: Artwork[];
  settings: GallerySettings;
  lang: Language;
  room: Room;
  selected: Artwork | null;
  runtime: RuntimeRef;
  paused: boolean;
  reduced: boolean;
  onSelect: (slug: string, control?: string) => void;
  onDoor: () => void;
  onGalleryEnd: () => void;
  onReady: () => void;
  onProgress: (value: number) => void;
  onNear: (slug: string | null) => void;
  onFailure: () => void;
  restore: Snapshot | null;
  nearby: string | null;
};
type Placement = { position: [number, number, number]; rotation: number; width: number; height: number };
function placement(art: Artwork, index: number, room: Room, roomWidth = 1, extra = 0): Placement {
  const ratio = art.image.width / art.image.height;
  const height = Math.min(3.1, 3.2 / ratio);
  const width = height * ratio;
  if (room === 'gallery')
    return { position: [index * 4.1, 3.05 + (index % 2 ? .28 : 0), -1.2], rotation: 0, width, height };
  if(index===0) return {position:[-.35*roomWidth,3.25,-8.24-extra],rotation:0,width:width*Math.min(1,roomWidth*1.45),height:height*Math.min(1,roomWidth*1.45)};
  const side = index % 2 === 0 ? -1 : 1;
  return {
    position: [side * 4.76 * roomWidth, 2.7, (index%2?1.1:-1.2) - Math.floor(index / 2) * 4.8],
    rotation: side === -1 ? Math.PI / 2 : -Math.PI / 2,
    width,
    height,
  };
}
function Frame({
  extra,
  art,
  index,
  room,
  onSelect,
  roomWidth,
  runtime,
  reduced,
}: {
  art: Artwork;
  index: number;
  room: Room;
  onSelect: SceneProps['onSelect'];
  extra: number;
  roomWidth: number;
  runtime: RuntimeRef;
  reduced: boolean;
}) {
  const wave = useMemo(() => ({ strength: { value: 0 }, phase: { value: 0 } }), []);
  useFrame((_, dt) => {
    const moving = room === 'gallery' && !reduced ? Math.min(runtime.current.velocity / walkingSpeed(room), 1) : 0;
    wave.strength.value = THREE.MathUtils.damp(wave.strength.value, moving, 5, dt);
    wave.phase.value += Math.min(dt, 0.05) * 2.7;
  });
  const refraction = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.walkStrength = wave.strength;
      shader.uniforms.wavePhase = wave.phase;
      shader.fragmentShader =
        'uniform float walkStrength; uniform float wavePhase;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      vec2 p=vMapUv-vec2(.48,.51);
      float ring=sin(length(p*vec2(1.,1.35))*35.-wavePhase)*cos((p.x-p.y)*12.+wavePhase*.32);
      vec2 bend=walkStrength*.002*ring*normalize(p+vec2(.0001))*(1.-smoothstep(.14,.51,length(p)));
      vec2 uv=clamp(vMapUv+bend,0.,1.);
      vec4 colorSample=texture2D(map,uv);

      diffuseColor*=colorSample;`,
        );
    },
    [wave],
  );
  const texture = usePaintingTexture(art.image.texture);
  const p = placement(art, index, room, roomWidth, extra);
  return (
    <group position={p.position} rotation={[0, p.rotation, 0]}>
      <mesh
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta > 8) return;
          onSelect(art.slug, `painting-${art.slug}`);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <boxGeometry args={[p.width + 0.48, p.height + 0.48, 0.12]} />
        <meshStandardMaterial color="#35333a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[p.width + 0.33, p.height + 0.33]} />
        <meshStandardMaterial color="#eae8e9" />
      </mesh>
      <mesh
        position={[0, 0, 0.075]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 8) return;
          onSelect(art.slug, `painting-${art.slug}`);
        }}
      >
        <planeGeometry args={[p.width, p.height]} />
        <meshBasicMaterial map={texture} toneMapped={false} onBeforeCompile={refraction} />
      </mesh>
      <Glazing width={p.width+.33} height={p.height+.33} depth={.086}/>
      <mesh position={[0, -p.height / 2 - 0.48, 0.015]}>
        <planeGeometry args={[0.46, 0.08]} />
        <meshBasicMaterial color="#b1adb5" />
      </mesh>
    </group>
  );
}
function World(props: SceneProps) {
  const { artworks, room, runtime, paused, reduced, onSelect, onDoor, onGalleryEnd, onNear, selected, restore } =
    props;
  const { camera, gl } = useThree();
  const { width, height } = useThree((state) => state.size);
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = room === 'home' && width / height < 0.85 ? 62 : 43;
    camera.updateProjectionMatrix();
  }, [camera, width, height, room]);
  const plan=props.settings.roomLayout??initialLayout;
  const roomWidth = THREE.MathUtils.clamp((width / height) * 0.9, 0.46, 1)*(plan.shape==='intimate'?.88:1);
  const bounds=useMemo(()=>cabinetBounds(plan,roomWidth),[plan,roomWidth]);
  const route=useRef<{target:Pose|null;points:Pose[]}>({target:null,points:[]});
  const lastRoom = useRef(room);
  const doorway = useRef(0);
  const near = useRef<string | null>(null);
  const phase = useRef(0);
  const restorePhase = useRef(false);
  const initialized = useRef(false);
  const floorDown = useRef<{ x: number; y: number } | null>(null);
  const lookTarget=useMemo(()=>new THREE.Vector3(),[]);
  const v1 = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(...runtime.current.look), [runtime]);
  const visible=useMemo(()=>{
    if(room!=='home'||!plan.featured)return artworks;
    const featured=artworks.find(a=>a.id===plan.featured);
    return featured?[featured,...artworks.filter(a=>a!==featured)]:artworks;
  },[artworks,plan.featured,room]);
  const extra = homeExtension(artworks.length),
    wall = wallEnd(artworks.length);
  const [section, setSection] = useState(0);
  const first = Math.max(0, section - 5),
    last = section + 7;
  const critical = useMemo(() => artworks.slice(0, 3).map((a) => a.image.texture), [artworks]);
  useTexture(critical);
  useEffect(() => {
    let next = 0;
    const frame = requestAnimationFrame(() => {
      next = requestAnimationFrame(props.onReady);
    });
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      props.onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(next);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, props.onReady, props.onFailure, props.onProgress]);
  useEffect(() => {
    runtime.current.keys.clear();
    runtime.current.moveTo = null;
    route.current={target:null,points:[]};
    if(room==='home' && inside(runtime.current.pose,bounds))runtime.current.pose.z=bounds.front+.035;
    if (lastRoom.current !== room) {
      runtime.current.pose = room === 'home' ? { x: 2.4 * roomWidth, z: -4.65 - extra } : { x: -1.9, z: 1 };
      runtime.current.room = room;
      lastRoom.current = room;
      initialized.current = false;
      doorway.current = performance.now() + 1200;
    }
  }, [room, runtime, extra, roomWidth,bounds]);
  useEffect(() => {
    if (restore) {
      runtime.current.pose = { ...restore.pose };
      runtime.current.camera = [...restore.camera];
      runtime.current.look = [...restore.look];
      camera.position.set(...restore.camera);
      look.set(...restore.look);
      camera.lookAt(look);
      restorePhase.current = true;
      phase.current = performance.now() + 650;
    }
  }, [restore, runtime, camera, look]);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.04),
      state = runtime.current;
    const disabled = paused || !!selected;
    let dx = 0,
      dz = 0;
    let remaining = Infinity;
    if (!disabled) {
      const k = state.keys;
      dx = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0);
      dz = (k.has('ArrowDown') || k.has('s') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') ? 1 : 0);
      if (dx || dz) state.moveTo = null;
      if (state.moveTo) {
        if(route.current.target!==state.moveTo){
          route.current={target:state.moveTo,points:room==='home'?routeAround(state.pose,state.moveTo,bounds,4.5*roomWidth):[state.moveTo]};
        }
        const point=route.current.points[0]??state.pose;
        const x=point.x-state.pose.x,z=room==='gallery'?0:point.z-state.pose.z;
        remaining = Math.hypot(x, z);
        dx = x;
        dz = z;
      }
      if (room === 'gallery') {
        if (!dx) dx = -dz;
        dz = 0;
      }
      const length = Math.hypot(dx, dz);
      if (length) {
        dx /= length;
        dz /= length;
      }
    }
    const speed = !disabled && (dx || dz) ? walkingSpeed(room) : 0;
    const previousX = state.pose.x,
      previousZ = state.pose.z;
    state.velocity = THREE.MathUtils.damp(state.velocity, speed, speed ? 8 : 20, dt);
    if (!disabled) {
      const distance = Math.min(remaining, state.velocity * dt);
      const nextX=state.pose.x+dx*distance, nextZ=state.pose.z+dz*distance;
      if(room!=='home'||!inside({x:nextX,z:state.pose.z},bounds))state.pose.x=nextX;
      if(room!=='home'||!inside({x:state.pose.x,z:nextZ},bounds))state.pose.z=nextZ;
      if(distance>=remaining){route.current.points.shift();if(!route.current.points.length)state.moveTo=null;}
      state.pose.x = THREE.MathUtils.clamp(
        state.pose.x,
        room === 'home' ? -4.5 * roomWidth : -2.8,
        room === 'home' ? 4.5 * roomWidth : wall + menuOffset,
      );
      state.pose.z = THREE.MathUtils.clamp(
        state.pose.z,
        room === 'home' ? -6.4 - extra : 0.4,
        room === 'home' ? 5.4 : 1.5,
      );
      if (speed)
        state.facing = room === 'gallery' ? (dx > 0 ? Math.PI * 0.52 : -Math.PI * 0.52) : Math.atan2(dx, dz);
    }
    state.velocity = Math.min(
      state.velocity,
      travelSpeed(previousX, previousZ, state.pose.x, state.pose.z, dt),
    );
    if (
      room === 'home' &&
      !disabled &&
      state.pose.z < -5.5 - extra &&
      Math.abs(state.pose.x - 2.45 * roomWidth) < 1.2 * roomWidth &&
      performance.now() > doorway.current
    ) {
      doorway.current = performance.now() + 2000;
      state.keys.clear();
      onDoor();
    }
    if (
      room === 'gallery' &&
      !disabled &&
      state.pose.x < -2.5 && dx < 0 &&
      performance.now() > doorway.current
    ) {
      doorway.current = performance.now() + 2000;
      state.keys.clear();
      onDoor();
    }
    const finish = wall + menuOffset - .08;
    if (room === 'gallery' && !disabled && previousX < finish && state.pose.x >= finish) {
      onGalleryEnd();
    }
    const region =
      room === 'gallery' ? Math.floor(state.pose.x / 4.1) : Math.floor((1.1 - state.pose.z) / 4.8) * 2;
    if (Math.abs(Math.max(0, region) - section) >= 3) setSection(Math.max(0, region));
    let closest: string | null = null,
      best = room === 'home' ? 1.95 * roomWidth : 1.15;
    for(let i=first;i<=Math.min(last,visible.length-1);i++) {
      const a=visible[i];
      const p = placement(a, i, room, roomWidth,extra);
      const dist =
        room === 'home'
          ? Math.hypot(state.pose.x - p.position[0], state.pose.z - (p.position[2]+(i===0?2:0)))
          : Math.abs(state.pose.x - p.position[0]);
      if (dist < best + (a.slug === near.current ? 0.45 : 0)) {
        best = dist;
        closest = a.slug;
      }
    }
    if (closest !== near.current) {
      near.current = closest;
      onNear(closest);
    }
    if (selected) {
      v1.set(0, 3, 12);
      look.set(0, 3, 0);
    } else if (restorePhase.current && performance.now() < phase.current) {
      v1.set(...state.camera);
      look.set(...state.look);
    } else {
      restorePhase.current = false;
      if (room === 'home') {
        const followX = Math.abs(state.pose.x) > 0.6 ? state.pose.x * 0.32 : 0;
        v1.set(followX, 2.65, state.pose.z + (width / height < 0.85 ? 9 : 7.65));
        look.lerp(lookTarget.set(followX, 2.35, state.pose.z - 5.1), 1 - Math.exp(-4 * dt));
      } else {
        const aspect = (camera as THREE.PerspectiveCamera).aspect;
        const distance = Math.max(10.4, 5.3 / aspect);
        const lead = Math.min(3.75, 2.15 * aspect);
        const halfView = distance * Math.tan(THREE.MathUtils.degToRad(43 / 2)) * aspect;
        const centerX = Math.min(state.pose.x + lead, wall + menuOffset - Math.min(3.2, halfView * .53));
        v1.set(centerX, 3.8, distance - 0.8);
        look.lerp(lookTarget.set(centerX, 3.02, -1.2), 1 - Math.exp(-5 * dt));
      }
    }
    if (!initialized.current || reduced || selected) {
      camera.position.copy(v1);
      initialized.current = true;
    } else camera.position.lerp(v1, 1 - Math.exp(-6 * dt));
    camera.lookAt(look);
    state.camera = camera.position.toArray() as [number, number, number];
    state.look = look.toArray() as [number, number, number];
  });
  const floorClick = (e: ThreeEvent<MouseEvent>) => {
    if (paused || selected) return;
    if (floorDown.current && Math.hypot(e.clientX - floorDown.current.x, e.clientY - floorDown.current.y) > 8)
      return;
    const x = e.point.x,
      z = e.point.z;
    if (isFloorReachable(room, room === 'home' ? x / roomWidth : x, z, visible.length))
      runtime.current.moveTo = { x, z: room === 'gallery' ? 1 : z };
  };
  return (
    <>
      <color attach="background" args={['#e7e7e9']} />
      <fog attach="fog" args={['#d9d6d2', 25, 65]} />
      <ambientLight intensity={0.77} />
      <hemisphereLight args={['#fafafa', '#bababa', 1.03]} />
      <directionalLight
        position={[2, 10, 6]}
        intensity={1.53}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.001}
      />
      <group visible={!selected}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[room === 'home' ? 0 : wall / 2, -0.02, room === 'home' ? -extra / 2 : 0]}
          receiveShadow
          onPointerDown={(e) => {
            floorDown.current = { x: e.clientX, y: e.clientY };
          }}
          onClick={floorClick}
        >
          <planeGeometry args={[room === 'home' ? 20 : wall + 60, 40 + extra]} />
          <FinishMaterial finish={room==='home'?'oak':'stone'} u={room==='home'?4:(wall+60)/5} v={(40+extra)/4}/>
        </mesh>
        {room === 'home' ? (
          <>
            <group scale={[roomWidth, 1, 1]}>
              <Atrium extension={extra} plan={plan}/>
            </group>
            <Html
              zIndexRange={[1, 0]}
              position={[-2.98 * roomWidth, 2.77, -8.18 - extra]}
              center
              distanceFactor={5.8 * roomWidth}
            >
              <div className="atelier-inscription">
                <span>Amal.</span>
                <h1>{props.settings.title}</h1>
                <p>{props.settings.statement}</p>
              </div>
            </Html>
            <Html
              zIndexRange={[2, 0]}
              position={[3.4 * roomWidth, 1.62, -8.1 - extra]}
              center

            >
              <button className="door-letter" onClick={onDoor}>
                Gallery ↗
              </button>
            </Html>
          </>
        ) : (
          <>
            <StoneCourt count={artworks.length} wall={wall}/>
            <Html
              zIndexRange={[1, 0]}
              position={[wall + menuOffset, 2.65, -1.35]}
              center

            >
              <button className="wall-return" onClick={() => { runtime.current.moveTo = { x: wall + menuOffset, z: 1 }; }}>
                Menu ↗
              </button>
            </Html>
            <Html zIndexRange={[1, 0]} position={[-3.85, 2.65, -1.35]} center>
              <button className="wall-return" onClick={onDoor}>
                Atelier ↙
              </button>
            </Html>
          </>
        )}
        {visible.slice(first,last+1).map(
          (art, local) => {const i=local+first;return (
              <Suspense key={`${room}-${art.id}`} fallback={null}>
                <Frame
                  extra={extra}
                  roomWidth={roomWidth}
                  art={art}
                  index={i}
                  room={room}
                  onSelect={onSelect}
                  runtime={runtime}
                  reduced={reduced}
                />
                {props.nearby === art.slug && (
                  <Html
                    center
                    zIndexRange={[5, 2]}
                    position={
                      room === 'gallery'
                        ? [
                            i * 4.1,
                            placement(art, i, room).position[1] - placement(art, i, room).height / 2 - 0.48,
                            -0.95,
                          ]
                        : i===0 ? [-.35*roomWidth,1.57,-7.85-extra] : [(i % 2 ? 1 : -1) * 3.45 * roomWidth, 1.42, placement(art, i, room).position[2]]
                    }
                  >
                    <button
                      className="work-marker"
                      id={'approach-' + art.slug}
                      onClick={() => onSelect(art.slug, 'approach-' + art.slug)}
                    >
                      View painting
                    </button>
                  </Html>
                )}
              </Suspense>
            );},
        )}
        <Footprints runtime={runtime} room={room} />
      </group>
      {!selected && <Avatar reduced={reduced} runtime={runtime} />}
    </>
  );
}
export default function GalleryScene(props: SceneProps) {
  const [dpr, setDpr] = useStateDpr();
  return (
    <Canvas
      dpr={dpr}
      frameloop={props.paused ? 'demand' : 'always'}
      camera={{ position: [0, 4, 12.3], fov: 43, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#e7e7e9');
      }}
      aria-label="Interactive three dimensional art gallery"
    >
      <LoadingProgress onProgress={props.onProgress} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Suspense fallback={null}>
        {props.room==='home' && (props.settings.roomLayout?.shape??'crescent')==='crescent' ? <CrescentEntrance {...props}/> : <World {...props}/>} 
      </Suspense>
    </Canvas>
  );
}
import { useState } from 'react';
function useStateDpr() {
  return useState(Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio, 1.6));
}

function LoadingProgress({ onProgress }: { onProgress: (value: number) => void }) {
  const { loaded, total } = useProgress();
  useEffect(() => {
    onProgress(total ? Math.min(90, Math.round((loaded / total) * 90)) : 0);
  }, [loaded, total, onProgress]);
  return null;
}
