'use client';
import { Suspense, type RefObject } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Artwork, RoomLayout } from '@amal/shared';
import { Avatar } from './avatar';
import { Atrium, StoneCourt, FinishMaterial, Footprints } from './architecture';
import { galleryFrameSpacing, menuOffset } from '@/lib/scene-motion';
import { Frame, placement } from './exhibition-frame';
import type { SceneProps } from './scene';

type DisplayProps = {
  scene: SceneProps;
  plan: RoomLayout;
  visible: Artwork[];
  roomWidth: number;
  first: number;
  last: number;
  wall: number;
  extra: number;
  floorDown: RefObject<{x: number; y: number} | null>;
  floorClick: (e: ThreeEvent<MouseEvent>) => void;
};

export function WorldDisplay({scene: props, plan, roomWidth, visible, first, last, wall, extra, floorDown, floorClick}: DisplayProps) {
  const { artworks, room, runtime, selected, reduced, onSelect, onDoor } = props;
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
                            i * galleryFrameSpacing,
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
