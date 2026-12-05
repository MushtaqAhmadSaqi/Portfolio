export const durations = { instant: 100, fast: 160, base: 240, slow: 420, scene: 700 } as const;

export const springs = {
  snappy: { stiffness: 500, damping: 35, mass: 1 },
  smooth: { stiffness: 220, damping: 28, mass: 1 },
  soft: { stiffness: 120, damping: 20, mass: 1.2 },
  bouncy: { stiffness: 350, damping: 14, mass: 1 },
} as const;

export const motionQuery = '(prefers-reduced-motion: reduce)';
export const finePointerQuery = '(hover: hover) and (pointer: fine)';
export const useReducedMotion = () => matchMedia(motionQuery);
export const usePointerFine = () => matchMedia(finePointerQuery);
