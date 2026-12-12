export const RIDGE_WIDTH = 720;
export const RIDGE_HEIGHT = 440;

const { sin, cos, exp, abs } = Math;

/**
 * Procedural topographic elevation slice inspired by Skardu valleys.
 * Used identically by the build-time static SVG and the interactive hero canvas.
 */
export function section(x: number, t: number): number {
  const ridge = (center: number, width: number, height: number) =>
    height * exp(-Math.pow(abs((x - center) / width), 1.22));
  const peak = ridge(358 - 99 * t + 26 * sin(7 * t), 75 + t * 65, 213);
  const east = ridge(516 + 74 * t, 61, 100 + 29 * sin(t * 8));
  const west = ridge(164 - 66 * t, 63, 79);
  const folds = 10 * sin(x / 27 + 5 * t) + 5 * cos(x / 11 - t * 8) + 3 * sin(x / 6 + t * 9);
  return 267 + t * 137 - (peak + east + west + folds) * Math.pow(1 - t, 1.38)
    + 17 * sin(x / 67 - 7 * t) * t;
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
