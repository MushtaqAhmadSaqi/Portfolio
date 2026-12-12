export const durations = {
  instant: 100,
  fast: 140,
  base: 200,
  slow: 240,
  scene: 400,
} as const;

export const springs = {
  snappy: { stiffness: 500, damping: 35, mass: 1 },
  smooth: { stiffness: 220, damping: 28, mass: 1 },
  press: { stiffness: 700, damping: 30, mass: 0.6 },
  lens: { stiffness: 260, damping: 24, mass: 0.8 },
} as const;

export const motionQuery = '(prefers-reduced-motion: reduce)';
export const reducedTransparencyQuery = '(prefers-reduced-transparency: reduce)';
export const finePointerQuery = '(hover: hover) and (pointer: fine)';

export const useReducedMotion = () => matchMedia(motionQuery);
export const useReducedTransparency = () => matchMedia(reducedTransparencyQuery);
export const usePointerFine = () => matchMedia(finePointerQuery);
