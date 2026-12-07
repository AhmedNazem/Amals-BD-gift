'use client';
import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { Move, MoveHorizontal } from 'lucide-react';
import type { RuntimeRef } from './types';
import type { Room } from '@/lib/journey';

export function WalkStick({ runtime, room, lang }: { runtime: RuntimeRef; room: Room; lang: string }) {
  const base = useRef<HTMLDivElement>(null);
  const touch = useRef<{ id: number; x: number; y: number; radius: number } | null>(null);
  const reset = useCallback(() => {
    touch.current = null;
    runtime.current.stick = undefined;
    base.current?.removeAttribute('data-held');
    base.current?.style.removeProperty('--stick-x');
    base.current?.style.removeProperty('--stick-y');
  }, [runtime]);
  useEffect(() => {
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
      reset();
    };
  }, [reset]);
  function steer(e: PointerEvent<HTMLDivElement>) {
    const origin = touch.current;
    if (origin?.id !== e.pointerId) return;
    const dx = (e.clientX - origin.x) / origin.radius;
    const dy = room === 'gallery' ? 0 : (e.clientY - origin.y) / origin.radius;
    const distance = Math.hypot(dx, dy);
    const x = dx / Math.max(1, distance), y = dy / Math.max(1, distance);
    const speed = Math.max(0, Math.min(1, (distance - 0.12) / 0.88));
    runtime.current.stick = { x: speed * dx / (distance || 1), y: speed * dy / (distance || 1) };
    e.currentTarget.style.setProperty('--stick-x', x * origin.radius + 'px');
    e.currentTarget.style.setProperty('--stick-y', y * origin.radius + 'px');
  }
  const Icon = room === 'gallery' ? MoveHorizontal : Move;
  return <div className="walk-stick" ref={base} aria-hidden="true"
    onPointerDown={e => {
      if (touch.current || e.button !== 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      touch.current = { id: e.pointerId, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, radius: rect.width * 0.31 };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.held = '';
      runtime.current.moveTo = null;
      steer(e);
    }}
    onPointerMove={steer}
    onLostPointerCapture={e => { if (touch.current?.id === e.pointerId) reset(); }}
    onPointerCancel={e => { if (touch.current?.id === e.pointerId) reset(); }}
    onPointerUp={e => { if (touch.current?.id === e.pointerId) reset(); }}>
    <span><Icon size={17} strokeWidth={1.5} /></span>
    <small>{lang === 'ar' ? 'اسحب للمشي' : 'Drag to walk'}</small>
  </div>;
}
