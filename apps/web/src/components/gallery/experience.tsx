'use client';
import { useState } from 'react';
import type { Room } from '@/lib/journey';
import type { GalleryData } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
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
import { ArtistPlaque, openArtistPlaque } from './artist-plaque';
import { Wordmark } from '../brand';
import { LanguageSwitch } from '../language-switch';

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
  const { lang, href } = useLanguage();
  const { t } = useTranslation('visitor');
  const [room, setRoom] = useState<Room>(initialRoom);
  const [menu, setMenu] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const music = useAtelierMusic();
  const controls = useGalleryRuntime(initialRoom);
  const { surface, runtime, drag, clearInput } = controls;
  const {
    fallback, setFallback, failed, setFailed, ready, setReady, progress, reportProgress,
    retry, Scene, reduced, stalled, setStalled, retryScene, sceneReady, sceneFailure,
  } = useGalleryLoading(data.artworks, controls);
  const { selected, selectedSlug, index, restore, setRestore, select, closeWork } =
    useGallerySelection(data.artworks, initialSlug, ready, controls, setRoom);
  const { cover, crossing, changeRoom, door, openGalleryEnd } = useGalleryCrossing(
    data.settings.roomLayout, reduced, controls, setRoom, setMenu, setRestore,
  );
  const [plaqueOpen, setPlaqueOpen] = useState(false);
  const paused = plaqueOpen || menu || cover || fallback;
  const overlay = !!selected || menu;
  const dialog = useGalleryDialogFocus(overlay, menu, selectedSlug);
  const { pointerDown, pointerMove } = useGalleryInput({
    artworks: data.artworks, room, paused, selectedSlug, menu, near, index, select, closeWork,
    setMenu,
  }, controls);
  const catalog = fallback && (
    <GalleryFallback {...{data, select, retryScene, failed, stalled}} dismiss={() => {
      setFailed(false);
      setStalled(false);
    }} />
  );
  return (<>
    <div hidden={!!selected}>{catalog}</div>
    {(!fallback || selected) && <main className={`gallery-experience room-${room} ${overlay ? 'has-overlay' : ''}`}>
      <a href={href('/catalog')} className="skip-link">
        {t('nav.skipToCollection')}
      </a>
      {room === 'home' && !overlay && <div className="plaque-transcript"><h1>{pick(lang, data.settings.title, data.settings.titleAr)}</h1><p>{pick(lang, data.settings.statement, data.settings.statementAr)}</p></div>}
      <header className="site-header gallery-header" inert={overlay}><Wordmark />
        {room === 'home' && (
          <button className="folio-menu" onClick={() => changeRoom('gallery')}>{t('gallery.galleryButton')}</button>
        )}
        <LanguageSwitch />
        <button className="folio-music" aria-pressed={music.enabled} onClick={music.toggle}>{music.enabled?t('gallery.musicOn'):t('gallery.musicOff')}</button>
        <button className="folio-menu" id="open-menu" onClick={() => { clearInput(); setMenu(true); }}>
          {t('gallery.menu')}
        </button>
      </header>
      <div
        ref={surface}
        tabIndex={0}
        className="scene-surface"
        aria-label={t('gallery.movementArea')}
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
              onProgress={reportProgress}
              onNear={setNear}
              nearby={overlay ? null : near}
              onFailure={sceneFailure}
              restore={restore}
            />
          </SceneBoundary>
        )}
      </div>
      {!overlay && (
          <nav className="accessible-artworks" aria-label={t('gallery.choosePainting')}>
            {data.artworks.map((a) => (
              <button
                id={`painting-${a.slug}`}
                key={a.id}
                onClick={() => select(a.slug, `painting-${a.slug}`)}
              >
                {pick(lang, a.title, a.titleAr)}
              </button>
            ))}
          </nav>
      )}
      {room === 'home' && !overlay && <button className="skip-link" onClick={() => openArtistPlaque()}>{t('nav.aboutArtist')}</button>}
      <ArtistPlaque settings={data.settings} lang={lang} onOpenChange={setPlaqueOpen} clearInput={clearInput} />
      <GalleryOverlays
        {...{dialog, menu, room, music, data, setMenu, select, changeRoom, setFallback,
          selected, lang, index, preview, closeWork}}
      />
      {cover && <RoomWash key={crossing} crossing={crossing} />}
      {!ready && !fallback && (
        <GalleryEntranceCover progress={progress} onRevealed={() => setReady(true)} browse={() => {
          setReady(true);
          setFallback(true);
        }} />
      )}
    </main>}</>
  );
}
