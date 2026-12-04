'use client';
import { Html } from '@react-three/drei';
import type { Artwork } from '@amal/shared';
import { atArc, outer, stations } from '@/lib/crescent';
import type { SceneProps } from './scene';
import { Glazing, usePaintingTexture } from './framing';

export function CrescentPainting({
  art,
  index,
  near,
  onSelect,
}: {
  art: Artwork;
  index: number;
  near: boolean;
  onSelect: SceneProps['onSelect'];
}) {
  const a = stations[index],
    p = atArc(a, outer - 0.16);
  const texture = usePaintingTexture(art.image.texture);
  const ratio = art.image.width / art.image.height,
    h = Math.min(1.53, 1.85 / ratio),
    w = h * ratio;
  return (
    <group position={[p.x, 1.79, p.z]} rotation-y={Math.PI / 2 - a}>
      <mesh position={[0.038, -0.028, -0.048]}>
        <planeGeometry args={[w + 0.33, h + 0.33]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader={
            'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
          }
          fragmentShader={
            'varying vec2 p;void main(){vec2 e=min(p,1.-p);float m=smoothstep(0.,.063,min(e.x,e.y));gl_FragColor=vec4(.078,.058,.041,.35*m);}'
          }
        />
      </mesh>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 8) onSelect(art.slug, 'painting-' + art.slug);
        }}
      >
        <mesh>
          <boxGeometry args={[w + 0.182, h + 0.182, 0.055]} />
          <meshStandardMaterial color="#483e33" metalness={0.25} roughness={0.55} />
        </mesh>
        <mesh position-z={0.029}>
          <planeGeometry args={[w + 0.149, h + 0.149]} />
          <meshBasicMaterial color="#e8e0cf" toneMapped={false} />
        </mesh>
        <mesh position-z={0.032}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <Glazing width={w + .149} height={h + .149} depth={.041}/>
      </group>
      {near && (
        <Html center position={[0, -h / 2 - 0.22, 0.1]}>
          <button
            className="work-marker"
            id={'approach-' + art.slug}
            onClick={() => onSelect(art.slug, 'approach-' + art.slug)}
          >
            View painting
          </button>
        </Html>
      )}
    </group>
  );
}
