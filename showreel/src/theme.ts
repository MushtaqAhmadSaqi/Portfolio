import { Easing } from 'remotion';

/**
 * Single centralized design token theme for the Remotion showreel.
 * Matches the exact editorial-engineering palette of Mushtaq Ahmad's portfolio.
 */
export const SHOWREEL_THEME = {
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 420, // 14 seconds @ 30fps
  colors: {
    bg: '#09090B',
    surface: '#111114',
    ink: '#F4F4F0',
    secondary: '#A1A1AA',
    muted: '#767682',
    accent: '#FF4D1C',
    statusOk: '#22C55E',
    grid: 'rgba(244, 244, 240, 0.055)',
    border: 'rgba(244, 244, 240, 0.16)',
  },
  fonts: {
    display: '"Space Grotesk", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  springs: {
    snappy: { damping: 16, stiffness: 180, mass: 0.9 },
    editorial: { damping: 20, stiffness: 120, mass: 1.0 },
  },
  easings: {
    outExpo: Easing.out(Easing.exp),
    inOutCubic: Easing.inOut(Easing.cubic),
  },
} as const;
