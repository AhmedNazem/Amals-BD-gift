'use client';
import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { useTranslation } from 'react-i18next';
import type { SceneProps } from './scene';

const width = 120;
const height = 34;

function makeLabel(focused: boolean, label: string) {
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
  ctx.font = 'italic 15px Georgia, serif';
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
  const { t } = useTranslation('visitor');
  const label = t('gallery.viewPainting');
  const texture = useMemo(() => makeLabel(focused, label), [focused, label]);
  useEffect(() => () => texture.dispose(), [texture]);
  const camera = useThree(state => state.camera);
  const screenHeight = useThree(state => state.size.height);
  const pixel = 2 / (screenHeight * camera.projectionMatrix.elements[5]);
  const id = 'approach-' + slug;
  return <group position={position}>
    {/* Draw the label in scene depth, but keep its native button for touch and keyboard. */}
    <sprite scale={[width * pixel, height * pixel, 1]}>
      <spriteMaterial map={texture} sizeAttenuation={false} transparent={false} toneMapped={false}/>
    </sprite>
    <Html center zIndexRange={[5, 2]}>
      <button id={id} aria-label={label}
        style={{ display: 'block', width, height: 44, opacity: 0, cursor: 'pointer' }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onClick={() => onSelect(slug, id)}>{label}</button>
    </Html>
  </group>;
}
