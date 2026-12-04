'use client';
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from 'react';
import dynamic from 'next/dynamic';
import { RotateCcw, X } from 'lucide-react';
import type { GalleryData } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { Wordmark } from '../brand';
import { Catalog } from '../catalog';
import { ArtworkDetail } from '../artwork-detail';
import { InkMenu } from './ink-menu';
import { RoomWash } from './room-wash';
import { useAtelierMusic } from './atelier-music';
import { type Runtime, type Snapshot } from './types';
import { atArc, exitAngle } from '@/lib/crescent';
import { menuOffset, wallEnd } from '@/lib/scene-motion';
import {
  initialJourney,
  focusWork,
  returnFromWork,
  changeRoom as transitionRoom,
  type Room,
} from '@/lib/journey';
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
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
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(12);
  const [retry, setRetry] = useState(0);
  const Scene = useMemo(() => dynamic(() => import('./scene'), { ssr: false }), [retry]);
  const [cover, setCover] = useState(false);
  const music = useAtelierMusic();
  const [crossing, setCrossing] = useState(0);
  const afterClose = useRef<(() => void) | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [restore, setRestore] = useState<Snapshot | null>(null);
  const endOfWall = wallEnd(data.artworks.length);
  const surface = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const saved = useRef<Snapshot | null>(null);
  const initiator = useRef<HTMLElement | null>(null);
  const hasFocusHistory = useRef(false);
  const switching = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const drag = useRef<{ x: number; y: number; pose: number } | null>(null);
  const nearRef = useRef(near);
  nearRef.current = near;
  const initialOpened = useRef(false);
  const journey = useRef(initialJourney());
  const runtime = useRef<Runtime>({
    pose: initialRoom === 'gallery' ? { x: 0, z: 1 } : { x: 0, z: 4.1 },
    velocity: 0,
    facing: 0,
    keys: new Set(),
    moveTo: null,
    camera: [0, 4, 12.3],
    look: [0, 2, -1],
    room: initialRoom,
  });
  const [stalled, setStalled] = useState(false);
  const sceneLoaded = useRef(false);
  const selected = data.artworks.find((a) => a.slug === selectedSlug) || null;
  const index = selected ? data.artworks.indexOf(selected) : -1;
  const paused = menu || cover || fallback;
  const clearInput = useCallback(() => {
    runtime.current.keys.clear();
    runtime.current.moveTo = null;
  }, []);
  const sceneReady = useCallback(() => {
    sceneLoaded.current = true;
    setProgress(100);
    timers.current.push(setTimeout(() => setReady(true), 650));
  }, []);
  const sceneFailure = useCallback(() => {
    setFailed(true);
    setFallback(true);
    setReady(true);
    clearInput();
  }, [clearInput]);
  const retrying = useRef(false);
  const retryScene = useCallback(async () => {
    if (retrying.current) return;
    retrying.current = true;
    clearInput();
    try {
      const module = await import('./scene');
      module.resetSceneTextures(data.artworks);
      sceneLoaded.current = false;
      setProgress(0);
      setReady(false);
      setFailed(false);
      setStalled(false);
      setFallback(false);
      setRetry((value) => value + 1);
    } catch {
      sceneFailure();
    } finally {
      retrying.current = false;
    }
  }, [clearInput, data.artworks, sceneFailure]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    const noGL = !document.createElement('canvas').getContext('webgl2');
    if (noGL) sceneFailure();
    window.addEventListener('blur', clearInput);
    document.addEventListener('visibilitychange', clearInput);
    return () => {
      media.removeEventListener('change', update);
      window.removeEventListener('blur', clearInput);
      document.removeEventListener('visibilitychange', clearInput);
      timers.current.forEach(clearTimeout);
    };
  }, [clearInput, sceneFailure]);
  useEffect(() => {
    if (ready) return;
    const stuck = setTimeout(() => {
      if (!sceneLoaded.current) {
        setStalled(true);
        setFallback(true);
        setReady(true);
        clearInput();
      }
    }, 12000);
    return () => clearTimeout(stuck);
  }, [ready, clearInput]);
  const select = useCallback(
    (slug: string, control?: string) => {
      const art = data.artworks.find((a) => a.slug === slug);
      if (!art) return;
      if (!saved.current) {
        saved.current = {
          pose: { ...runtime.current.pose },
          room: runtime.current.room,
          camera: [...runtime.current.camera],
          look: [...runtime.current.look],
        };
        initiator.current = (
          control ? document.getElementById(control) : document.activeElement
        ) as HTMLElement | null;
      }
      journey.current = focusWork(
        { ...journey.current, room: runtime.current.room, pose: { ...runtime.current.pose } },
        slug,
        control || 'open-menu',
      );
      clearInput();
      setMenu(false);
      setSelectedSlug(journey.current.selected);
      setRestore(null);
      const state = { ...window.history.state, amalFocused: true };
      if (hasFocusHistory.current) window.history.replaceState(state, '', `/gallery/${slug}`);
      else {
        window.history.pushState(state, '', `/gallery/${slug}`);
        hasFocusHistory.current = true;
      }
    },
    [data.artworks, clearInput],
  );
  const finishClose = useCallback(() => {
    journey.current = returnFromWork(journey.current);
    setSelectedSlug(journey.current.selected);
    clearInput();
    if (saved.current) {
      setRoom(journey.current.room);
      setRestore(saved.current);
      runtime.current.pose = { ...journey.current.pose };
      saved.current = null;
    }
    hasFocusHistory.current = false;
    if (afterClose.current) {
      const complete = afterClose.current;
      afterClose.current = null;
      complete();
      return;
    }
    timers.current.push(
      setTimeout(() => {
        const el = initiator.current;
        if (el?.isConnected && el.getClientRects().length && !el.closest('[inert]'))
          el.focus({ preventScroll: true });
        else if (journey.current.restoreFocus && document.getElementById(journey.current.restoreFocus)) {
          document.getElementById(journey.current.restoreFocus)?.focus({ preventScroll: true });
        } else surface.current?.focus({ preventScroll: true });
      }, 60),
    );
  }, [clearInput]);
  const closeWork = useCallback(() => {
    if (hasFocusHistory.current) window.history.back();
    else finishClose();
  }, [finishClose]);
  useEffect(() => {
    const pop = () => {
      const match = window.location.pathname.match(/^\/gallery\/([^/]+)$/);
      if (match) {
        const slug = decodeURIComponent(match[1]);
        if (data.artworks.some((a) => a.slug === slug)) {
          setSelectedSlug(slug);
          hasFocusHistory.current = true;
          return;
        }
      }
      finishClose();
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, [data.artworks, finishClose]);
  useEffect(() => {
    if (initialSlug && ready && !initialOpened.current) {
      initialOpened.current = true;
      select(initialSlug);
    }
  }, [initialSlug, ready, select]);
  const changeRoom = useCallback(
    (destination: Room) => {
      if (switching.current || destination === runtime.current.room) return;
      switching.current = true;
      clearInput();
      setMenu(false);
      setCover(true);
      setCrossing((n) => n + 1);
      timers.current.push(
        setTimeout(
          () => {
            journey.current = transitionRoom({ ...journey.current, room: runtime.current.room }, destination);
            setRoom(journey.current.room);
            runtime.current.room = destination;
            runtime.current.pose = destination === 'gallery' ? { x: 0, z: 1 } : (data.settings.roomLayout?.shape ?? 'crescent') === 'crescent' ? atArc(exitAngle - .24) : { x: 0, z: -4.6 };
            setRestore(null);
            window.history.replaceState(
              { ...window.history.state, amalFocused: false },
              '',
              destination === 'gallery' ? '/?room=gallery' : '/',
            );
            timers.current.push(
              setTimeout(
                () => {
                  setCover(false);
                  switching.current = false;
                  surface.current?.focus({ preventScroll: true });
                },
                reduced ? 98 : 560,
              ),
            );
          },
          reduced ? 38 : 386,
        ),
      );
    },
    [clearInput, reduced, data.settings.roomLayout?.shape],
  );
  const exitExhibition = useCallback(() => {
    afterClose.current = () => {
      if (runtime.current.room === 'gallery') changeRoom('home');
      else surface.current?.focus({ preventScroll: true });
    };
    closeWork();
  }, [changeRoom, closeWork]);
  const door = useCallback(
    () => changeRoom(runtime.current.room === 'home' ? 'gallery' : 'home'),
    [changeRoom],
  );
  const openGalleryEnd = useCallback(() => {
    clearInput();
    drag.current = null;
    setMenu(true);
  }, [clearInput]);
  useEffect(() => {
    if (!paused && !selectedSlug) return;
    clearInput();
  }, [paused, selectedSlug, clearInput]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : document.activeElement;
      if (event.defaultPrevented || event.isComposing) return;
      if (
        target?.closest(
          'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]',
        ) &&
        !(event.key === 'Escape' && menu)
      )
        return;
      if (event.key === 'Escape') {
        if (selectedSlug) {
          event.preventDefault();
          closeWork();
        } else if (menu) setMenu(false);
        return;
      }
      if (
        selectedSlug &&
        !event.repeat &&
        !event.ctrlKey &&
        !event.metaKey &&
        ['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(event.key)
      ) {
        event.preventDefault();
        const next = data.artworks[index + (['ArrowLeft', 'a'].includes(event.key) ? -1 : 1)];
        if (next) select(next.slug);
        else exitExhibition();
        return;
      }
      if (paused || selectedSlug || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      if (
        active !== document.body &&
        active !== surface.current &&
        !surface.current?.contains(active) &&
        !active?.closest('.accessible-artworks,.gallery-header')
      )
        return;
      if (event.key === 'Enter' && nearRef.current && !active?.closest('button,a')) {
        event.preventDefault();
        select(nearRef.current);
        return;
      }
      const code = event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key;
      if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(code)) {
        event.preventDefault();
        if (event.repeat && !runtime.current.keys.has(code)) return;
        runtime.current.keys.add(code);
      }
    };
    const up = (event: KeyboardEvent) => {
      runtime.current.keys.delete(
        event.code.startsWith('Key') ? event.code.slice(3).toLowerCase() : event.key,
      );
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', up);
    };
  }, [paused, selectedSlug, menu, select, closeWork, exitExhibition, data.artworks, index]);
  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || runtime.current.room !== 'gallery' || paused || selectedSlug) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const current = runtime.current.moveTo?.x ?? runtime.current.pose.x;
      runtime.current.moveTo = {
        x: Math.max(-2.8, Math.min(endOfWall + menuOffset, current + delta * 0.013)),
        z: 1,
      };
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [paused, selectedSlug, endOfWall]);
  const overlay = !!selected || menu;
  useEffect(() => {
    if (!overlay) return;
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    const focusables = () =>
      Array.from(
        element?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),a[href],input,textarea,[tabindex="0"]',
        ) || [],
      ).filter((e) => e.getClientRects().length);
    const timer = setTimeout(() => focusables()[0]?.focus({ preventScroll: true }), 50);
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const all = focusables(),
        first = all[0],
        last = all.at(-1);
      if (!first) return;
      if (
        event.shiftKey &&
        (document.activeElement === first || !element?.contains(document.activeElement))
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', trap);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', trap);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [overlay, menu, selectedSlug]);
  const pointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (room === 'gallery' && !paused && !selected) {
      drag.current = { x: e.clientX, y: e.clientY, pose: runtime.current.pose.x };
    }
  };
  const pointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || paused || selected) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 8) {
      const unitsPerPixel = e.pointerType === 'touch' ? 8.2 / e.currentTarget.clientWidth : .022;
      runtime.current.moveTo = {
        x: Math.max(-2.8, Math.min(endOfWall + menuOffset, drag.current.pose - dx * unitsPerPixel)),
        z: 1,
      };
    }
  };
  if (fallback && !selected)
    return (
      <>
        <Catalog data={data} onOpen={(slug) => select(slug, `catalog-${slug}`)} onReturn={retryScene} />
        {(failed || stalled) && (
          <div className="recovery-banner" role="status">
            <span>
              {stalled
                ? t(
                    'The room is taking a little longer. Browse the collection while it prepares.',
                    'يحتاج المرسم إلى وقت أطول. تصفّحي الأعمال في هذه الأثناء.',
                  )
                : t(
                    'The 3D room is unavailable. The full collection is here.',
                    'الغرفة ثلاثية الأبعاد غير متاحة. يمكنك تصفّح الأعمال كاملة.',
                  )}
            </span>
            <button onClick={retryScene}>
              <RotateCcw size={14} />
              {t('Retry 3D', 'إعادة المحاولة')}
            </button>
            <button
              onClick={() => {
                setFailed(false);
                setStalled(false);
              }}
              aria-label={t('Dismiss status', 'إخفاء الحالة')}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </>
    );
  return (
    <main className={`gallery-experience room-${room} ${overlay ? 'has-overlay' : ''}`}>
      <a href="/catalog" className="skip-link">
        {t('Skip to accessible collection', 'انتقلي إلى الأعمال')}
      </a>
      {room === 'home' && !overlay && <div className="plaque-transcript"><h1>{data.settings.title}</h1><p>{data.settings.statement}</p></div>}
      <header className="site-header gallery-header" inert={overlay}>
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
      <div ref={dialog}>
        {menu && (
          <InkMenu
            room={room}
            music={music}
            artworks={data.artworks}
            settings={data.settings}
            onClose={() => setMenu(false)}
            onSelect={(slug) => select(slug, 'open-menu')}
            onRoom={(destination) => {
              setMenu(false);
              changeRoom(destination);
            }}
            onCatalog={() => {
              setMenu(false);
              setFallback(true);
            }}
          />
        )}
        {selected && (
          <div
            className="detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'ar' ? selected.titleAr : selected.title}
          >
            <ArtworkDetail
              art={selected}
              settings={data.settings}
              overlay
              preview={preview}
              onClose={closeWork}
              onExitExhibition={exitExhibition}
              onNeighbor={(slug) => select(slug)}
              neighbors={{ previous: data.artworks[index - 1], next: data.artworks[index + 1] }}
            />
          </div>
        )}
      </div>
      {cover && <RoomWash key={crossing} crossing={crossing} />}
      {!ready && !fallback && (
        <div className="entrance-cover">
          <div className="loading-signature">
            <Wordmark link={false} />
            <div
              role="progressbar"
              aria-label="Preparing the atelier"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
            </div>
            <div className="loading-meta">
              <span>{String(progress).padStart(2, '0')}%</span>
              <span>Atelier</span>
            </div>
          </div>
          <button
            className="loading-catalog"
            onClick={() => {
              setReady(true);
              setFallback(true);
            }}
          >
            Browse collection
          </button>
        </div>
      )}
    </main>
  );
}

