'use client';
import { useEffect, useRef } from 'react';
import type { Artwork } from '@amal/shared';

export function useCatalogEntrances(works: Artwork[], query: string) {
  const catalog = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const root = catalog.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        const key = element.dataset.entrance!;
        observer.unobserve(element);
        if (seen.current.has(key)) continue;
        seen.current.add(key);
        if (motion.matches) element.dataset.catalogEntering = '';
      }
    });
    const settle = (event: AnimationEvent) => {
      if (event.animationName === 'catalog-arrive' && event.target instanceof HTMLElement)
        delete event.target.dataset.catalogEntering;
    };
    root.addEventListener('animationend', settle);
    root.addEventListener('animationcancel', settle);
    root.querySelectorAll('[data-entrance]').forEach(element => observer.observe(element));
    return () => {
      observer.disconnect();
      root.removeEventListener('animationend', settle);
      root.removeEventListener('animationcancel', settle);
      root.querySelectorAll('[data-catalog-entering]').forEach(el => el.removeAttribute('data-catalog-entering'));
    };
  }, [works, query]);
  return catalog;
}
