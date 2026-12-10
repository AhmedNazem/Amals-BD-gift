/** The painting's zoom: scale 1 is fitted to the screen, x and y shift it from the centre. */
export type View = { scale: number; x: number; y: number };
export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Bounds = { picture: Size; stage: Size; max: number };

export const fitted: View = { scale: 1, x: 0, y: 0 };

const between = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value)) || 0;

/** Keeps the scale in range and never lets an edge of the painting come away from the screen's edge. */
export function clampView(view: View, { picture, stage, max }: Bounds): View {
  const scale = Math.max(1, Math.min(max, view.scale));
  return {
    scale,
    x: between(view.x, Math.max(0, (picture.width * scale - stage.width) / 2)),
    y: between(view.y, Math.max(0, (picture.height * scale - stage.height) / 2)),
  };
}

/** Zooms so that the spot at `point`, measured from the middle of the screen, stays where it is. */
export function zoomAt(view: View, scale: number, point: Point, bounds: Bounds): View {
  const next = Math.max(1, Math.min(bounds.max, scale));
  const ratio = next / view.scale;
  return clampView({ scale: next, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio }, bounds);
}

/** Twice past the photo's own pixels, at least 3 times the fitted size and at most 6. */
export const maxScale = (natural: number, shown: number, density: number) =>
  Math.max(3, Math.min(6, (natural / (shown * density)) * 2));
