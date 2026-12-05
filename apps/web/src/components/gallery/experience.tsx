'use client';
import { useState } from 'react';
import type { Room } from '@/lib/journey';
import type { GalleryData } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { RoomWash } from './room-wash';
import { useAtelierMusic } from './atelier-music';
import { useGalleryRuntime } from './use-gallery-runtime';
import { useGalleryLoading } from './use-gallery-loading';
import { useGallerySelection } from './use-gallery-selection';
import { useGalleryCrossing } from './use-gallery-crossing';
import { useGalleryInput } from './use-gallery-input';
import { useGalleryDialogFocus } from './use-gallery-dialog-focus';
import { GalleryFallback } from './gallery-fallback';
import { GalleryEntranceCover } from './gallery-entrance-cover';
import { GalleryOverlays } from './gallery-overlays';
import { SceneBoundary } from './scene-boundary';

export function GalleryExperience({
  data,
  initialSlug,
  initialRoom = 'home',
  preview = false,
}: {
  data: GalleryData;
  initialSlug?: string;
  initialRoom?: Room;
  preview?: boolean;
}) {
  const { lang, t } = useLanguage();
  const [room, setRoom] = useState<Room>(initialRoom);
  const [menu, setMenu] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const music = useAtelierMusic();
  const controls = useGalleryRuntime(initialRoom);
  const { surface, runtime, drag, clearInput } = controls;
  const {
    fallback, setFallback, failed, setFailed, ready, setReady, progress, setProgress,
    retry, Scene, reduced, stalled, setStalled, retryScene, sceneReady, sceneFailure,
  } = useGalleryLoading(data.artworks, controls);
  const { selected, selectedSlug, index, restore, setRestore, select, closeWork, afterClose } =
    useGallerySelection(data.artworks, initialSlug, ready, controls, setRoom, setMenu);
  const { cover, crossing, changeRoom, exitExhibition, door, openGalleryEnd } = useGalleryCrossing(
    data.settings.roomLayout, reduced, controls, setRoom, setMenu, setRestore, afterClose, closeWork,
  );
  const paused = menu || cover || fallback;
  const overlay = !!selected || menu;
  const dialog = useGalleryDialogFocus(overlay, menu, selectedSlug);
  const { pointerDown, pointerMove } = useGalleryInput({
    artworks: data.artworks, room, paused, selectedSlug, menu, near, index, select, closeWork,
    exitExhibition, setMenu,
  }, controls);
  if (fallback && !selected) return (
    <GalleryFallback {...{data, select, retryScene, failed, stalled}} dismiss={() => {
      setFailed(false);
      setStalled(false);
    }} />
  );
  return (
    <main className={`gallery-experience room-${room} ${overlay ? 'has-overlay' : ''}`}>
      <a href="/catalog" className="skip-link">
        {t('Skip to accessible collection', 'انتقلي إلى الأعمال')}
      </a>
      {room === 'home' && !overlay && <div className="plaque-transcript"><h1>{data.settings.title}</h1><p>{data.settings.statement}</p></div>}
      <header className="site-header gallery-header" inert={overlay}>
        {room === 'home' && (
          <button className="folio-menu" onClick={() => changeRoom('gallery')}>Gallery</button>
        )}
        <button className="folio-music" aria-pressed={music.enabled} onClick={music.toggle}>{music.enabled?'Music on':'Music off'}</button>
        <button
          className="folio-menu"
          id="open-menu"
          onClick={() => {
            clearInput();
            setMenu(true);
          }}
        >
          Menu
        </button>
      </header>
      <div
        ref={surface}
        tabIndex={0}
        className="scene-surface"
        aria-label={t(
          'Gallery movement area. Arrow keys or WASD to walk, Enter to view a nearby painting.',
          'منطقة الحركة. استخدمي الأسهم للمشي وEnter لفتح لوحة قريبة.',
        )}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
          clearInput();
        }}
      >
        {!fallback && (
          <SceneBoundary key={retry} onError={sceneFailure}>
            <Scene
              artworks={data.artworks}
              settings={data.settings}
              lang={lang}
              room={room}
              selected={selected}
              runtime={runtime}
              paused={paused}
              reduced={reduced}
              onSelect={select}
              onDoor={door}
              onGalleryEnd={openGalleryEnd}
              onReady={sceneReady}
              onProgress={setProgress}
              onNear={setNear}
              nearby={overlay ? null : near}
              onFailure={sceneFailure}
              restore={restore}
            />
          </SceneBoundary>
        )}
      </div>
      {!overlay && (
        <>
          <nav className="accessible-artworks" aria-label={t('Choose a painting', 'اختاري لوحة')}>
            {data.artworks.map((a) => (
              <button
                id={`painting-${a.slug}`}
                key={a.id}
                onClick={() => select(a.slug, `painting-${a.slug}`)}
              >
                {lang === 'ar' ? a.titleAr : a.title}
              </button>
            ))}
          </nav>
        </>
      )}
      <GalleryOverlays
        {...{dialog, menu, room, music, data, setMenu, select, changeRoom, setFallback,
          selected, lang, index, preview, closeWork, exitExhibition}}
      />
      {cover && <RoomWash key={crossing} crossing={crossing} />}
      {!ready && !fallback && (
        <GalleryEntranceCover progress={progress} browse={() => {
          setReady(true);
          setFallback(true);
        }} />
      )}
    </main>
  );
}
