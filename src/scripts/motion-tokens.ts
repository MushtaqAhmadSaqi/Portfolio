export const durations = {
  instant: 100,
  fast: 160,
  base: 240,
  slow: 420,
  scene: 700,
  clay: 820,
} as const;

export const springs = {
  snappy: { stiffness: 500, damping: 35, mass: 1 },
  smooth: { stiffness: 220, damping: 28, mass: 1 },
  soft: { stiffness: 120, damping: 20, mass: 1.2 },
  bouncy: { stiffness: 350, damping: 14, mass: 1 },
  press: { stiffness: 700, damping: 30, mass: 0.6 },
  clay: { stiffness: 420, damping: 11, mass: 1 },
  lens: { stiffness: 260, damping: 24, mass: 0.8 },
} as const;

export const motionQuery = '(prefers-reduced-motion: reduce)';
export const reducedTransparencyQuery = '(prefers-reduced-transparency: reduce)';
export const finePointerQuery = '(hover: hover) and (pointer: fine)';

export const useReducedMotion = () => matchMedia(motionQuery);
export const useReducedTransparency = () => matchMedia(reducedTransparencyQuery);
export const usePointerFine = () => matchMedia(finePointerQuery);
