'use client';
import { Suspense, type RefObject } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Artwork, RoomLayout } from '@amal/shared';
import { PaintingPrompt } from './painting-prompt';
import { openArtistPlaque, plaqueKey } from './artist-plaque';
import { Avatar } from './avatar';
import { Atrium, StoneCourt, FinishMaterial, Footprints } from './architecture';
import { galleryFrameSpacing, menuOffset } from '@/lib/scene-motion';
import { Frame, placement } from './exhibition-frame';
import type { SceneProps } from './scene';
import { pick } from '@/lib/locale';
import { useTranslation } from 'react-i18next';

type DisplayProps = {
  scene: SceneProps;
  plan: RoomLayout;
  visible: (Artwork | null)[];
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
  const { t } = useTranslation('visitor');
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
              <div className="plaque-open" role="button" tabIndex={0} aria-label={t('gallery.aboutArtist')}
                onClick={openArtistPlaque} onKeyDown={plaqueKey}>
                <div className="atelier-inscription">
                  <span>Amal.</span>
                  <h1>{pick(props.lang, props.settings.title, props.settings.titleAr)}</h1>
                  <p>{pick(props.lang, props.settings.statement, props.settings.statementAr)}</p>
                </div>
              </div>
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
              {/* The menu opens at once from the sign, as it does when she walks to the end of the wall. */}
              <button className="wall-return" onClick={props.onGalleryEnd}>
                {t('gallery.wallMenu')}
              </button>
            </Html>
            <Html zIndexRange={[1, 0]} position={[-3.85, 2.65, -1.35]} center>
              <button className="wall-return" onClick={onDoor}>
                {t('gallery.wallAtelier')}
              </button>
            </Html>
          </>
        )}
        {visible.slice(first,last+1).map(
          (art, local) => {const i=local+first;return art && (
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
                  <PaintingPrompt slug={art.slug} onSelect={onSelect}
                    position={
                      room === 'gallery'
                        ? [
                            i * galleryFrameSpacing,
                            placement(art, i, room).position[1] - placement(art, i, room).height / 2 - 0.48,
                            -0.95,
                          ]
                        : i===0 ? [-.35*roomWidth,1.57,-7.85-extra] : [(i % 2 ? 1 : -1) * 3.45 * roomWidth, 1.42, placement(art, i, room).position[2]]
                    }
                  />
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
