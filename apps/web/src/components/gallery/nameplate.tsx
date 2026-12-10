'use client';
import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { Language } from '@amal/shared';
import { nameplateLines } from '@/lib/nameplate-lines';

const size = { width: 640, height: 144 };
const room = 580;
const base = 58;
const paired = 48;
const smallest = 34;

/** World size of the plate under a painting, and how far below the painting's lower edge its centre hangs. */
export const nameplate = { width: 1.6, height: 0.36, drop: 0.52 };

// Georgia has no Arabic letters, so an Arabic title is set in Noto Sans Arabic.
const font = (lang: Language, px: number) => px + "px " + (lang === 'ar' ? "'Noto Sans Arabic', " : '') + 'Georgia, serif';

function engrave(title: string, lang: Language) {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dfd4bd';
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.fillStyle = '#352c24';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = lang === 'ar' ? 'rtl' : 'ltr';
  ctx.font = font(lang, base);
  const measure = (text: string) => ctx.measureText(text).width;
  const lines = nameplateLines(title, measure, room);
  // A long title takes two lines, then a smaller size, and only a very long one is also narrowed.
  const widest = Math.max(...lines.map(measure));
  const fitted = Math.floor((base * room) / Math.max(widest, room));
  const px = Math.max(smallest, Math.min(fitted, lines.length > 1 ? paired : base));
  ctx.font = font(lang, px);
  lines.forEach((line, i) => {
    const offset = (i - (lines.length - 1) / 2) * px * 1.3;
    ctx.fillText(line, size.width / 2, size.height / 2 + offset, room);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function Nameplate({ title, lang, y }: { title: string; lang: Language; y: number }) {
  // Draw again once the face has arrived, if it was still loading the first time.
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts.load(font(lang, base), title).then(() => live && setFontReady(true), () => {});
    return () => { live = false; };
  }, [title, lang]);
  const texture = useMemo(() => engrave(title, lang), [title, lang, fontReady]);
  useEffect(() => () => texture.dispose(), [texture]);
  const { width, height } = nameplate;
  return <group position={[0, y, 0.015]}>
    <mesh><boxGeometry args={[width + 0.02, height + 0.02, 0.03]} /><meshStandardMaterial color="#806c53" roughness={0.58} /></mesh>
    <mesh position-z={0.017}><planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
  </group>;
}
