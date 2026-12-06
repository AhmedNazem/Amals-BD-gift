'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Artwork } from '@amal/shared';
import type { GalleryRuntime } from './use-gallery-runtime';
import dynamic from 'next/dynamic';

export function useGalleryLoading(artworks: Artwork[], {clearInput, timers}: GalleryRuntime) {
  const [fallback, setFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(12);
  const [retry, setRetry] = useState(0);
  const Scene = useMemo(() => dynamic(() => import('./scene'), { ssr: false }), [retry]);
  const [reduced, setReduced] = useState(false);
  const [stalled, setStalled] = useState(false);
  const sceneLoaded = useRef(false);
  const sceneReady = useCallback(() => {
    if (sceneLoaded.current) return;
    sceneLoaded.current = true;
    setProgress(100);

  }, []);
  const reportProgress = useCallback((value: number) => {
    if (!sceneLoaded.current) setProgress(previous => Math.max(previous, value));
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
      module.resetSceneTextures(artworks);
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
  }, [clearInput, artworks, sceneFailure]);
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
  return { fallback, setFallback, failed, setFailed, ready, setReady, progress, reportProgress, retry,
    Scene, reduced, stalled, setStalled, sceneReady, sceneFailure, retryScene };
}
