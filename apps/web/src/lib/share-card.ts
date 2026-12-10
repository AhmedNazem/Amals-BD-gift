import { create } from 'qrcode';
import { localePath, type Locale } from './locale';

/** The painting's page on the public site, which the page's canonical link names. */
export function shareLink(canonical: string | null, here: string, lang: Locale, slug: string) {
  return new URL(localePath(lang, `/gallery/${slug}`), canonical || here).href;
}

/** Her monogram, as in public/identity/ink-mark.svg. */
export const monogram = {
  path: 'M23 111 L55 33 L61 34 L85 65 L116 28 L124 26 L118 93 Q144 96 191 85 L179 99 Q140 108 102 105 L108 53 L82 87 L58 51 L34 103 Z',
  left: 14, top: 18, width: 184, height: 102,
};

type Dot = { x: number; y: number; right: boolean; down: boolean };

/**
 * One drop of the code as a path: a dot, bridged to the neighbours on its right and below.
 * Separate dots read noticeably less reliably than joined ones.
 */
export function inkDrop({ x, y, right, down }: Dot) {
  const dot = `M${x} ${y + 0.5}a.5 .5 0 1 1 1 0a.5 .5 0 1 1 -1 0z`;
  // Every part runs clockwise, so that overlaps stay filled.
  return dot + (right ? `M${x + 0.5} ${y}h1v1h-1z` : '') + (down ? `M${x} ${y + 0.5}h1v1h-1z` : '');
}

/** The code as ink drops, three corner eyes and a clear square in the middle for the monogram. */
export function qrArt(link: string) {
  // The highest error correction, so the covered middle can be recovered.
  const { modules } = create(link, { errorCorrectionLevel: 'H' });
  const size = modules.size;
  const hole = Math.round(size * 0.13);
  const logo = { x: (size - 1) / 2 - hole, size: hole * 2 + 1 };
  const eyes: [number, number][] = [[0, 0], [size - 7, 0], [0, size - 7]];
  const dots: Dot[] = [];
  const covered = (x: number, y: number) =>
    (x >= logo.x && x < logo.x + logo.size && y >= logo.x && y < logo.x + logo.size) ||
    eyes.some(([left, top]) => x >= left && x < left + 7 && y >= top && y < top + 7);
  const inked = (x: number, y: number) => x < size && y < size && !!modules.get(y, x) && !covered(x, y);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) if (inked(x, y)) dots.push({ x, y, right: inked(x + 1, y), down: inked(x, y + 1) });
  return { size, dots, eyes, logo };
}

/** Where the monogram goes inside the clear square. */
export function monogramPlace({ x, size }: { x: number; size: number }) {
  const scale = (size - 2) / monogram.width;
  return { scale, x: x + 1 - monogram.left * scale, y: x + (size - monogram.height * scale) / 2 - monogram.top * scale };
}

export function fitInside(picture: { width: number; height: number }, width: number, height: number) {
  const scale = Math.min(width / picture.width, height / picture.height);
  return { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) };
}

export const cardFileName = (slug: string) => `amal-${slug}.jpg`;
