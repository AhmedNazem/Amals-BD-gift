'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { jumpTo } from '@/lib/page-scroll';

/**
 * Each dashboard view opens at its top. Closing the painting editor returns her
 * to where she was in the collection.
 */
export function useViewScroll(view: string) {
  const current = useRef(view);
  const places = useRef<Record<string, number>>({});
  useEffect(() => {
    const note = () => { places.current[current.current] = window.scrollY; };
    addEventListener('scroll', note, { passive: true });
    return () => removeEventListener('scroll', note);
  }, []);
  useLayoutEffect(() => {
    const previous = current.current;
    if (previous === view) return;
    current.current = view;
    jumpTo(previous === 'editor' ? places.current[view] ?? 0 : 0);
  }, [view]);
}
