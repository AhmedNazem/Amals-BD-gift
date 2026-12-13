import { toCentimetres, type Dimensions } from '@amal/shared/dimensions';

/** The figure beside the painting stands this tall, in centimetres; her portrait is 280 × 750 and fills its height. */
export const figureHeight = 165;
const figureWidth = (figureHeight * 280) / 750;
const eyeLevel = 150; // where galleries centre a painting, above the floor
const margin = 30;
const gap = 45; // between the figure and the painting: standing beside it, as a visitor would
const headroom = 35; // wall above the tallest thing in view
const narrowest = 180; // room on the floor for the one-metre scale

type Box = { x: number; y: number; width: number; height: number };

/**
 * A wall seen face-on, measured in centimetres: the figure standing on the floor and the painting hung at gallery
 * height to her side, all at true scale. The wall is cropped close around them, so a small painting fills the view
 * instead of floating on a wide empty wall; a large one makes the wall grow.
 */
export function wallScene(size: Dimensions): { width: number; height: number; floor: number; figure: Box; painting: Box } {
  const { width, height } = toCentimetres(size);
  // Gallery height, raised only as far as a tall painting needs to clear the floor.
  const centre = Math.max(eyeLevel, height / 2 + 20);
  const floor = headroom + Math.max(figureHeight, centre + height / 2);
  const figure = { x: margin, y: floor - figureHeight, width: figureWidth, height: figureHeight };
  const paintingX = figure.x + figure.width + gap;
  const painting = { x: paintingX, y: floor - centre - height / 2, width, height };
  return { width: Math.max(narrowest, paintingX + width + margin), height: floor + 24, floor, figure, painting };
}
