'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clampView, fitted, maxScale, zoomAt, type Bounds, type Point, type View } from '@/lib/painting-zoom';

const arrows: Record<string, Point> = {
  ArrowLeft: { x: 80, y: 0 }, ArrowRight: { x: -80, y: 0 }, ArrowUp: { x: 0, y: 80 }, ArrowDown: { x: 0, y: -80 },
};

/** Pinch, drag, wheel, double tap and keys for a painting shown on a stage. */
export function usePaintingGestures() {
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const travelled = useRef(0);
  const lastTap = useRef<(Point & { time: number }) | null>(null);
  const [view, setView] = useState<View>(fitted);
  const [dragging, setDragging] = useState(false);

  const bounds = (): Bounds | null => {
    const area = stage.current, image = picture.current;
    if (!area || !image) return null;
    return {
      picture: { width: image.offsetWidth, height: image.offsetHeight },
      stage: { width: area.clientWidth, height: area.clientHeight },
      max: maxScale(image.naturalWidth, image.offsetWidth || 1, devicePixelRatio),
    };
  };
  /** A screen position, measured from the middle of the stage. */
  const fromCentre = (x: number, y: number): Point => {
    const box = stage.current!.getBoundingClientRect();
    return { x: x - box.left - box.width / 2, y: y - box.top - box.height / 2 };
  };
  const change = (next: (view: View, limits: Bounds) => View) => {
    const limits = bounds();
    if (limits) setView((current) => next(current, limits));
  };
  const zoomBy = (factor: number, point: Point = { x: 0, y: 0 }) =>
    change((v, b) => zoomAt(v, v.scale * factor, point, b));
  const pan = (dx: number, dy: number) => change((v, b) => clampView({ ...v, x: v.x + dx, y: v.y + dy }, b));

  const wheel = useRef(zoomBy);
  wheel.current = zoomBy;
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    const scroll = (event: WheelEvent) => {
      event.preventDefault();
      // A trackpad pinch arrives as a ctrl+wheel with small steps.
      wheel.current(Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0018)), fromCentre(event.clientX, event.clientY));
    };
    const resized = () => setView(fitted);
    area.addEventListener('wheel', scroll, { passive: false });
    window.addEventListener('resize', resized);
    return () => {
      area.removeEventListener('wheel', scroll);
      window.removeEventListener('resize', resized);
    };
  }, []);

  const down = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!pointers.current.size) travelled.current = 0;
    else travelled.current = Infinity;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setDragging(true);
  };
  const move = (event: PointerEvent) => {
    const before = pointers.current.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, now);
    travelled.current += Math.hypot(now.x - before.x, now.y - before.y);
    if (!other) return pan(now.x - before.x, now.y - before.y);
    const spread = (point: Point) => Math.hypot(point.x - other.x, point.y - other.y);
    if (spread(before) > 0) zoomBy(spread(now) / spread(before), fromCentre((now.x + other.x) / 2, (now.y + other.y) / 2));
    pan((now.x - before.x) / 2, (now.y - before.y) / 2);
  };
  const up = (event: PointerEvent) => {
    if (!pointers.current.delete(event.pointerId) || pointers.current.size) return;
    setDragging(false);
    if (event.type !== 'pointerup' || travelled.current > 8) return;
    const tap = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const first = lastTap.current;
    const double = first && tap.time - first.time < 350 && Math.hypot(tap.x - first.x, tap.y - first.y) < 32;
    lastTap.current = double ? null : tap;
    if (double) change((v, b) => (v.scale > 1 ? fitted : zoomAt(v, 2.5, fromCentre(tap.x, tap.y), b)));
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === '+' || event.key === '=') zoomBy(1.4);
    else if (event.key === '-') zoomBy(1 / 1.4);
    else if (event.key === '0') setView(fitted);
    else if (arrows[event.key]) pan(arrows[event.key].x, arrows[event.key].y);
    else return;
    event.preventDefault();
  };

  return {
    stage, picture, view, dragging, zoomBy, key,
    handlers: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up },
  };
}
