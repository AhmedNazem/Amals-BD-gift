'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Canvas } from '@react-three/fiber';
import { useTexture, useProgress, PerformanceMonitor } from '@react-three/drei';
import type { Artwork, GallerySettings, Language } from '@amal/shared';
import type { Room } from '@/lib/journey';
import { CrescentEntrance, crescentMaps } from './crescent-entrance';
import { watchLoadProgress } from './load-progress';
import { portraitAtlas } from './avatar';
import type { RuntimeRef, Snapshot } from './types';
import { WarmRoom } from './warm-room';
import { useSharing } from '@/lib/share-open';
import { World } from './world';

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
export default function GalleryScene(props: SceneProps) {
  const { t } = useTranslation('visitor');
  const [dpr, setDpr] = useStateDpr();
  // A share card covers the room: drawing it underneath only slows the phone down.
  const sharing = useSharing();
  const mounted = useRef(false);
  const roomMounted = useCallback(() => { mounted.current = true; }, []);
  return (
    <Canvas
      dpr={dpr}
      frameloop={props.paused || sharing ? 'demand' : 'always'}
      camera={{ position: [0, 4, 12.3], fov: 43, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#e7e7e9');
      }}
      aria-label={t('gallery.sceneLabel')}
    >
      <LoadingProgress onProgress={props.onProgress} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <WarmRoom mounted={mounted} ready={props.onReady} lowerResolution={() => setDpr(1)} />
      <Suspense fallback={null}>
        {props.room==='home' && (props.settings.roomLayout?.shape??'crescent')==='crescent' ? <CrescentEntrance {...props} onReady={roomMounted}/> : <World {...props} onReady={roomMounted}/>}
      </Suspense>
    </Canvas>
  );
}
function useStateDpr() {
  return useState(Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio, 1.6));
}

// Listens to the store directly: subscribing through the hook re-rendered this mid-render of a painting.
function LoadingProgress({ onProgress }: { onProgress: (value: number) => void }) {
  useEffect(() => watchLoadProgress(useProgress, onProgress), [onProgress]);
  return null;
}
