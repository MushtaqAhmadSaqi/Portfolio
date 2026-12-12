import { Easing } from 'remotion';

/**
 * Field Notes · Obsidian Glass (Ink) palette & typography for the Remotion showreel.
 * Synchronized with src/lib/themes.ts and src/styles/tokens.css.
 */
export const SHOWREEL_THEME = {
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 480, // 16.0 seconds @ 30fps
  colors: {
    bg: '#101619',
    surface1: '#182125',
    surfaceRaised: '#202B30',
    text: '#F5F3EB',
    secondary: '#B5C3C5',
    rule: '#354348',
    controlLine: '#84969A',
    accent: '#F6AE77',
    accentHover: '#FFC799',
    onAccent: '#20160E',
    focus: '#99DCDD',
    statusOk: '#8CD4A4',
  },
  fonts: {
    display: '"Instrument Serif", Georgia, "Times New Roman", serif',
    body: '"Inter", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  springs: {
    snappy: { damping: 24, stiffness: 260, mass: 0.9 },
    editorial: { damping: 26, stiffness: 160, mass: 1.0 },
  },
  easings: {
    outExpo: Easing.out(Easing.exp),
    editorial: Easing.bezier(0.16, 1, 0.3, 1),
    inOutCubic: Easing.inOut(Easing.cubic),
  },
} as const;
