'use client';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { motionAllowed } from '@/lib/view-transition';

const ease = 'cubic-bezier(.2,.8,.2,1)';

/**
 * Rows glide from where they were to where they are now, and a painting that
 * was not in the list before blooms in. Rows carry their id in data-row.
 */
export function useRowMotion(list: RefObject<HTMLElement | null>, order: string) {
  const places = useRef<Map<string, number> | null>(null);
  // Positions are measured inside the list (it is the rows' offset parent) and again whenever it
  // changes size, such as when fonts or pictures arrive, so a glide always starts from the true place.
  const measure = () => new Map([...(list.current?.querySelectorAll<HTMLElement>(':scope > [data-row]') ?? [])]
    .map((row) => [row.dataset.row!, row.offsetTop]));
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const watch = new ResizeObserver(() => { if (places.current) places.current = measure(); });
    watch.observe(el);
    return () => watch.disconnect();
  }, [list]);
  useLayoutEffect(() => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>(':scope > [data-row]') ?? [])];
    const now = measure();
    const before = places.current;
    places.current = now;
    if (!before || !motionAllowed()) return;
    for (const row of rows) {
      const was = before.get(row.dataset.row!);
      if (was === undefined)
        row.animate(
          [{ opacity: 0, transform: 'translateY(16px) scale(.985)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
          { duration: 560, easing: ease },
        );
      else if (Math.abs(was - now.get(row.dataset.row!)!) > 1)
        row.animate([{ transform: `translateY(${was - now.get(row.dataset.row!)!}px)` }, { transform: 'none' }], { duration: 520, easing: ease });
    }
  }, [list, order]);
}
