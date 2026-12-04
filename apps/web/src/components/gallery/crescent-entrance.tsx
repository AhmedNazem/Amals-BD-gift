'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { Artwork } from '@amal/shared';
import type { SceneProps } from './scene';
import { Avatar } from './avatar';
import { Footprints } from './architecture';
import { CrescentShell, crescentMaps } from './crescent-materials';
import { atArc, polar, walkArc, floorPoint, stations, exitAngle, outer, radius } from '@/lib/crescent';
import { walkingSpeed } from '@/lib/scene-motion';
import { Glazing, usePaintingTexture, WallPlaque } from './framing';
export { crescentMaps };

function Painting({
  art,
  index,
  near,
  onSelect,
}: {
  art: Artwork;
  index: number;
  near: boolean;
  onSelect: SceneProps['onSelect'];
}) {
  const a = stations[index],
    p = atArc(a, outer - 0.16);
  const texture = usePaintingTexture(art.image.texture);
  const ratio = art.image.width / art.image.height,
    h = Math.min(1.53, 1.85 / ratio),
    w = h * ratio;
  return (
    <group position={[p.x, 1.79, p.z]} rotation-y={Math.PI / 2 - a}>
      <mesh position={[0.038, -0.028, -0.048]}>
        <planeGeometry args={[w + 0.33, h + 0.33]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader={
            'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
          }
          fragmentShader={
            'varying vec2 p;void main(){vec2 e=min(p,1.-p);float m=smoothstep(0.,.063,min(e.x,e.y));gl_FragColor=vec4(.078,.058,.041,.35*m);}'
          }
        />
      </mesh>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 8) onSelect(art.slug, 'painting-' + art.slug);
        }}
      >
        <mesh>
          <boxGeometry args={[w + 0.182, h + 0.182, 0.055]} />
          <meshStandardMaterial color="#483e33" metalness={0.25} roughness={0.55} />
        </mesh>
        <mesh position-z={0.029}>
          <planeGeometry args={[w + 0.149, h + 0.149]} />
          <meshBasicMaterial color="#e8e0cf" toneMapped={false} />
        </mesh>
        <mesh position-z={0.032}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <Glazing width={w + .149} height={h + .149} depth={.041}/>
      </group>
      {near && (
        <Html center position={[0, -h / 2 - 0.22, 0.1]}>
          <button
            className="work-marker"
            id={'approach-' + art.slug}
            onClick={() => onSelect(art.slug, 'approach-' + art.slug)}
          >
            View painting
          </button>
        </Html>
      )}
    </group>
  );
}

export function CrescentEntrance(props: SceneProps) {
  const { runtime, onReady, onFailure, restore, selected, paused, reduced, onDoor, onNear } = props;
  const { camera, size, gl } = useThree();
  const textures = useTexture(crescentMaps);
  const maps = useMemo(
    () =>
      textures.map((src, i) => {
        const m = src.clone();
        m.colorSpace = THREE.SRGBColorSpace;
        if (i < 3) m.wrapS = THREE.MirroredRepeatWrapping;
        if (i === 1 || i === 2) m.wrapT = THREE.MirroredRepeatWrapping;
        m.anisotropy = 4;
        m.needsUpdate = true;
        return m;
      }),
    [textures],
  );
  useEffect(() => () => maps.forEach((m) => m.dispose()), [maps]);
  const works = useMemo(() => {
    const first = props.artworks.find((a) => a.id === props.settings.roomLayout?.featured);
    return (first ? [first, ...props.artworks.filter((a) => a !== first)] : props.artworks).slice(0, 3);
  }, [props.artworks, props.settings.roomLayout]);
  const near = useRef<string | null>(null),
    doorTriggered = useRef(false);
  const cast = useRef<THREE.Group>(null);
  const down = useRef({ x: 0, y: 0 }),
    initialized = useRef(false);
  const aim = useMemo(() => new THREE.Vector3(), []),
    eye = useMemo(() => new THREE.Vector3(), []),
    look = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const r = runtime.current;
    r.keys.clear();
    r.moveTo = null;
    r.velocity = 0;
    r.room = 'home';
    r.facing = Math.PI;
    const frame = requestAnimationFrame(onReady);
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [runtime, gl, onReady, onFailure]);
  useEffect(() => {
    if (restore?.room === 'home') {
      runtime.current.pose = { ...restore.pose };
      initialized.current = false;
    }
  }, [restore, runtime]);
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = size.width / size.height < 0.8 ? 62 : 48;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);
  useFrame((_, elapsed) => {
    const dt = Math.min(0.055, elapsed),
      s = runtime.current;
    const before = s.pose,
      from = polar(before),
      k = s.keys;
    let forward = Number(k.has('w') || k.has('ArrowUp')) - Number(k.has('s') || k.has('ArrowDown'));
    let outward = Number(k.has('a') || k.has('ArrowLeft')) - Number(k.has('d') || k.has('ArrowRight'));
    if (forward || outward) s.moveTo = null;
    let remaining = Infinity;
    if (s.moveTo) {
      const target = polar(s.moveTo);
      forward = (target.a - from.a) * from.r;
      outward = target.r - from.r;
      remaining = Math.hypot(forward, outward);
    }
    const magnitude = Math.hypot(forward, outward);
    if (!paused && !selected) {
      s.velocity = THREE.MathUtils.damp(s.velocity, magnitude > 0.001 ? walkingSpeed('home') : 0, 9, dt);
      if (magnitude > 0.001) {
        const step = Math.min(s.velocity * dt, remaining) / magnitude;
        s.pose = walkArc(from.a + (forward * step) / from.r, from.r + outward * step);
        const dx = s.pose.x - before.x,
          dz = s.pose.z - before.z;
        s.velocity = Math.min(s.velocity, Math.hypot(dx, dz) / Math.max(dt, 0.001));
        if (s.velocity > 0.03) s.facing = Math.atan2(dx, dz);
        if (forward > 0 && polar(s.pose).a >= exitAngle - 0.012 && !doorTriggered.current) {
          doorTriggered.current = true;
          s.keys.clear();
          s.moveTo = null;
          onDoor();
        }
      } else s.velocity = 0;
      if (remaining < 0.02) s.moveTo = null;
    } else s.velocity = 0;
    const { a, r } = polar(s.pose);
    if (cast.current) {
      cast.current.position.set(s.pose.x, 0.003, s.pose.z);
      cast.current.rotation.y = Math.PI / 2 - a - 0.58;
    }
    let nearest: string | null = null,
      dist = 1.32;
    works.forEach((art, i) => {
      const d = Math.hypot((stations[i] - a) * radius, r - (outer - 1.05));
      if (d < dist) {
        nearest = art.slug;
        dist = d;
      }
    });
    if (nearest !== near.current) {
      near.current = nearest;
      onNear(nearest);
    }
    const slim = size.width / size.height < 0.8;
    const cam = atArc(a - (slim ? 0.81 : 0.77), radius + 0.16 + (r - radius) * 0.44);
    const target = atArc(a + (slim ? 0.13 : 0.25), radius + (slim ? 0.64 : 0.86) + (r - radius) * 0.26);
    eye.set(cam.x, 2.06, cam.z);
    aim.set(target.x, 1.48, target.z);
    if (reduced || !initialized.current) {
      camera.position.copy(eye);
      look.copy(aim);
      initialized.current = true;
    } else {
      const f = 1 - Math.exp(-8 * dt);
      camera.position.lerp(eye, f);
      look.lerp(aim, f);
    }
    camera.lookAt(look);
    camera.position.toArray(s.camera);
    look.toArray(s.look);
  });
  const door = atArc(exitAngle + 0.035, radius),
    label = atArc(-0.075, outer - 0.036);
  return (
    <>
      <color attach="background" args={[selected ? '#e7e7e9' : '#b8afa1']} />
      {!selected && (
        <>
          <ambientLight intensity={1.1} />
          <directionalLight position={[0, 5, 4]} intensity={1.8} />
          <CrescentShell
            maps={maps}
            low={gl.capabilities.maxTextureSize < 8192}
            onDown={(e) => {
              down.current = { x: e.clientX, y: e.clientY };
            }}
            onFloor={(e, passage) => {
              if (!paused && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) < 8) {
                const point = passage ? walkArc(exitAngle, polar(e.point).r) : floorPoint(e.point);
                if (point) runtime.current.moveTo = point;
              }
            }}
          />
          {works.map((art, i) => (
            <Painting
              key={art.id}
              art={art}
              index={i}
              onSelect={props.onSelect}
              near={props.nearby === art.slug}
            />
          ))}
          <group position={[label.x, 1.57, label.z]} rotation-y={Math.PI / 2 + .075}>
            <WallPlaque title={props.settings.title} statement={props.settings.statement}/>
          </group>
          <Html center position={[door.x, 1.52, door.z]}>
            <button className="door-letter" onClick={onDoor}>
              Gallery ↗
            </button>
          </Html>
          <group ref={cast}>
            <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.62]} renderOrder={1}>
              <planeGeometry args={[0.81, 1.36]} />
              <shaderMaterial
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                uniforms={{ mask: { value: maps[4] } }}
                vertexShader={
                  'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
                }
                fragmentShader={
                  'uniform sampler2D mask;varying vec2 p;void main(){float a=texture2D(mask,p).r*(.24-.15*p.y);gl_FragColor=vec4(.15,.119,.094,a);}'
                }
              />
            </mesh>
          </group>
          <Footprints runtime={runtime} room="home" />
          <Avatar runtime={runtime} reduced={reduced} />
        </>
      )}
    </>
  );
}

