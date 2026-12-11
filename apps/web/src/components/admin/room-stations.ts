import { exitAngle, stations } from '../../lib/crescent';

/**
 * The Room Studio drawing is 280 × 180. Its outer wall runs from (18,145) to (262,145) with radius 126 and its inner
 * wall from (69,145) to (211,145) with radius 76, so both centres sit below the base line. Paintings hang on an arc
 * between them, nearer the outer wall where they hang in the room.
 */
const hang = { cx: 140, cy: 172, r: 110 };
// Where that arc meets the base line, so the first and last stations stay above the feet of the drawing.
const foot = Math.asin((hang.cy - 145) / hang.r);

// The walk begins just inside the entrance; the drawing spreads the walk from the left foot to the right one.
const walkStart = -0.12;

/** Where wall position `index` sits on the drawing, at its share of the walk from the entrance. */
export function stationOnPlan(index: number) {
  const share = (stations[index] - walkStart) / (exitAngle - walkStart);
  const angle = Math.PI - foot - share * (Math.PI - 2 * foot);
  return { x: hang.cx + hang.r * Math.cos(angle), y: hang.cy - hang.r * Math.sin(angle) };
}
