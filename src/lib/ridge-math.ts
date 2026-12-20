export const RIDGE_WIDTH = 720;
export const RIDGE_HEIGHT = 440;

const { sin, cos, exp, abs } = Math;

/**
 * Procedural topographic elevation slice inspired by Skardu valleys.
 * Used identically by the build-time static SVG and the interactive hero canvas.
 */
export function section(x: number, t: number): number {
  // Offset the ridgelines in depth so the near slopes cross the central massif.
  const ridge = (center: number, width: number, height: number) =>
    height * exp(-Math.pow(abs((x - center) / width), 1.08));
  const crest = ridge(358 - 125 * t + 17 * sin(8 * t), 92 + t * 38, 210);
  const east = ridge(522 + 91 * t, 72, 121 + 39 * sin(t * 7));
  const west = ridge(156 - 65 * t, 65, 94 + 30 * sin(t * 11));
  const spurs = ridge(291 - 143 * t, 24, 45) + ridge(405 + 88 * t, 31, 49);
  const folds = 12 * sin(x / 24 + 6 * t) + 6 * cos(x / 10 - t * 8)
    + 4.5 * sin(x / 5 + t * 9) + 2.4 * cos(x / 2.4 - 5 * t);
  const valley = 28 * sin(x / 79 - 6 * t) + 10 * cos(x / 38 + 7 * t);
  return 278 + t * 120 - (crest + east + west + spurs + folds) * Math.pow(1 - t, 1.31)
    + valley * t;
}

/** Approximate horizontal slope (dy/dx) along a ridge slice for subtle readout feedback. */
export function ridgeSlope(x: number, t: number): number {
  const step = 2;
  return -(section(x + step, t) - section(x - step, t)) / (2 * step);
}

export const RIDGE_WAYPOINTS = [
  { name: 'West shoulder', x: 164, t: 0.14 },
  { name: 'Main crest', x: 344, t: 0.08 },
  { name: 'East saddle', x: 472, t: 0.24 },
  { name: 'Apricot horizon', x: 540, t: 0.36 },
  { name: 'Valley floor', x: 260, t: 0.62 },
] as const;
