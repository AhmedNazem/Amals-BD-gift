/** A small increase in vertical field of view for handheld portrait and landscape viewports. */
export function handheldFov(width: number, height: number, baseline: number) {
  return baseline + (Math.min(width, height) <= 540 && Math.max(width, height) <= 1050 ? 3 : 0);
}
