'use client';
import { useEffect, useRef, type PointerEvent } from 'react';
import Lenis from 'lenis';
import { registerPageScroller } from '@/lib/page-scroll';

const gutter = 6;
const fine = () => matchMedia('(pointer: fine)').matches;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The thumb's size and travel for the page as it is now. */
function measure() {
  const view = innerHeight, limit = Math.max(1, document.documentElement.scrollHeight - view);
  const size = Math.max(44, (view - gutter * 2) * (view / (limit + view)));
  return { limit, size, room: view - gutter * 2 - size };
}

/**
 * Silky inertial scrolling (Lenis) and an ink-stroke scrollbar, only on pages whose own document scrolls,
 * never in the 3D rooms, and only with a mouse or trackpad: touch keeps its native momentum.
 * Inner scrolling lists stay native. Reduced motion keeps the scrollbar but scrolls 1:1.
 */
export function InkScroll() {
  const bar = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const drag = useRef<{ y: number; from: number } | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    let on = false, idle = 0, frame = 0;
    const paint = () => {
      frame = 0;
      if (!on || !thumb.current) return;
      const { limit, size, room } = measure();
      const y = lenis.current?.scroll ?? scrollY;
      const stretch = drag.current ? 1 : 1 + Math.min(Math.abs(lenis.current?.velocity ?? 0) / 120, 0.16);
      thumb.current.style.height = `${size}px`;
      thumb.current.style.transform = `translateY(${gutter + (Math.min(y, limit) / limit) * room}px) scaleY(${stretch})`;
    };
    const wake = () => {
      if (!on || !bar.current) return;
      bar.current.dataset.moving = '';
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (bar.current) delete bar.current.dataset.moving;
        paint();
      }, 900);
      frame ||= requestAnimationFrame(paint);
    };
    const check = () => {
      const want = fine() && root.scrollHeight > innerHeight + 2 && !document.querySelector('.gallery-experience');
      if (want !== on) {
        on = want;
        root.classList.toggle('ink-scroll', on);
        if (bar.current) bar.current.hidden = !on;
        lenis.current?.destroy();
        lenis.current = on && !still()
          ? new Lenis({ autoRaf: true, lerp: 0.09, allowNestedScroll: true, anchors: true, stopInertiaOnNavigate: true })
          : null;
        lenis.current?.on('scroll', wake);
        registerPageScroller(lenis.current);
      }
      if (on) wake();
    };
    const sizes = new ResizeObserver(check);
    sizes.observe(document.body);
    addEventListener('resize', check);
    addEventListener('scroll', wake, { passive: true });
    check();
    return () => {
      sizes.disconnect();
      removeEventListener('resize', check);
      removeEventListener('scroll', wake);
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      lenis.current?.destroy();
      lenis.current = null;
      registerPageScroller(null);
      root.classList.remove('ink-scroll');
    };
  }, []);

  const go = (top: number, immediate: boolean) => {
    if (lenis.current) lenis.current.scrollTo(top, immediate ? { immediate: true } : { duration: 1.1 });
    else scrollTo({ top, behavior: immediate || still() ? 'instant' : 'smooth' });
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const { limit, size, room } = measure();
    if (e.target === thumb.current) {
      drag.current = { y: e.clientY, from: lenis.current?.scroll ?? scrollY };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = '';
    } else go(((e.clientY - gutter - size / 2) / room) * limit, false);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { limit, room } = measure();
    go(drag.current.from + ((e.clientY - drag.current.y) / room) * limit, true);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
  };
  return (
    <div ref={bar} className="ink-scrollbar" hidden aria-hidden="true"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <span ref={thumb} />
    </div>
  );
}
