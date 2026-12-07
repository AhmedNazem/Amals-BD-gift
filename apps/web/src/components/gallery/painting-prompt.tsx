'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace, Vector3, type Group } from 'three';
import { useTranslation } from 'react-i18next';
import type { SceneProps } from './scene';

const width = 120;
const height = 34;
const margin = 12;
const anchor = new Vector3();
const ray = new Vector3();

// Georgia has no Arabic letters, and Arabic is never slanted: the Arabic label is set upright in Noto Sans Arabic.
const labelFont = (lang: string) => (lang === 'ar' ? "16px 'Noto Sans Arabic', Georgia, serif" : 'italic 15px Georgia, serif');

function makeLabel(focused: boolean, label: string, lang: string) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 3;
  canvas.height = height * 3;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(3, 3);
  ctx.fillStyle = '#f3f0eb';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = focused ? '#272322' : '#736c64';
  ctx.lineWidth = focused ? 3 : 1;
  const inset = ctx.lineWidth / 2;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.fillStyle = '#272322';
  ctx.font = labelFont(lang);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height / 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function PaintingPrompt({ slug, position, onSelect }: {
  slug: string;
  position: [number, number, number];
  onSelect: SceneProps['onSelect'];
}) {
  const [focused, setFocused] = useState(false);
  const { t, i18n } = useTranslation('visitor');
  const label = t('gallery.viewPainting');
  const lang = i18n.language;
  // Draw again once the face has arrived, if it was still loading the first time.
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts.load(labelFont(lang), label).then(() => live && setFontReady(true), () => {});
    return () => { live = false; };
  }, [label, lang]);
  const texture = useMemo(() => makeLabel(focused, label, lang), [focused, label, lang, fontReady]);
  useEffect(() => () => texture.dispose(), [texture]);
  const camera = useThree(state => state.camera);
  const screenHeight = useThree(state => state.size.height);
  const pixel = 2 / (screenHeight * camera.projectionMatrix.elements[5]);
  const id = 'approach-' + slug;
  const place = useRef<Group>(null);
  const label3d = useRef<Group>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Seen along a wall, a camera-facing label would dip into it, and near the screen edge it would slide off.
  // Draw it a little nearer on the same line of sight (same size on screen, as it ignores distance),
  // Hide it when its painting leaves the viewport, keeping the label anchored to the artwork.
  useFrame(({ camera, size }) => {
    if (!place.current || !label3d.current) return;
    place.current.getWorldPosition(anchor);
    const distance = anchor.distanceTo(camera.position);
    anchor.project(camera);
    const x = (width / 2 + margin) / (size.width / 2), y = (height / 2 + margin) / (size.height / 2);
    const visible = anchor.z >= -1 && anchor.z <= 1 && Math.abs(anchor.x) <= 1 - x && Math.abs(anchor.y) <= 1 - y;
    label3d.current.visible = visible;
    if (button.current) button.current.style.display = visible ? 'block' : 'none';
    if (!visible) return;
    ray.set(anchor.x, anchor.y, 0.5).unproject(camera).sub(camera.position).normalize();
    ray.multiplyScalar(Math.max(distance * 0.72, Math.min(distance, 1.2))).add(camera.position);
    label3d.current.position.copy(place.current.worldToLocal(ray));
  });
  return <group position={position} ref={place}><group ref={label3d}>
    {/* Draw the label in the scene, but keep its native button for touch and keyboard. It ignores depth, so the
        wall never cuts it, and is drawn after the walls (renderOrder) but before the visitor, whose see-through
        layers come later: she passes in front of it. */}
    <sprite scale={[width * pixel, height * pixel, 1]} renderOrder={1}>
      <spriteMaterial map={texture} sizeAttenuation={false} transparent={false} toneMapped={false}
        depthTest={false} depthWrite={false}/>
    </sprite>
    <Html center zIndexRange={[5, 2]}>
      <button ref={button} id={id} aria-label={label}
        style={{ display: 'block', width, height: 44, opacity: 0, cursor: 'pointer' }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onClick={() => onSelect(slug, id)}>{label}</button>
    </Html>
  </group></group>;
}
