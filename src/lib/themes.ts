// Build-time source for browser chrome, CSS, share cards and the Colophon.
export const ink = {
  'bg-canvas': '#0A0B0D',
  'surface-1': '#101216',
  'surface-raised': '#171A1E',
  'text-primary': '#F2F3EF',
  'text-secondary': '#B1B7C0',
  'text-muted': '#969EAA',
  rule: '#242830',
  'control-line': '#7E8694',
  accent: '#C5F86F',
  'accent-hover': '#D6FF90',
  'on-accent': '#0A0B0D',
  focus: '#89BFFF',
  'status-success': '#8CE39D',
  'status-error': '#FF9E94',
};
export type Palette = typeof ink;
export const paper: Palette = {
  'bg-canvas': '#F5F4EF',
  'surface-1': '#ECECE6',
  'surface-raised': '#FFFFFF',
  'text-primary': '#151715',
  'text-secondary': '#4D534D',
  'text-muted': '#545B55',
  rule: '#D5D5CD',
  'control-line': '#6A706A',
  accent: '#386A0B',
  'accent-hover': '#2B5308',
  'on-accent': '#FFFFFF',
  focus: '#2855A6',
  'status-success': '#1F6636',
  'status-error': '#A62626',
};

export const glassOpacity = 0.94;

function declarations(colors: Palette, scheme: 'dark' | 'light') {
  const values = Object.entries(colors).map(([key, value]) => `--${key}:${value}`);
  const border = scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
  const subtle = scheme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.035)';
  const accentSoft = scheme === 'dark' ? 'rgba(197,248,111,0.10)' : 'rgba(56,106,11,0.09)';
  const coolSoft = scheme === 'dark' ? 'rgba(137,191,255,0.10)' : 'rgba(40,85,166,0.09)';
  return [
    `color-scheme:${scheme}`,
    `--ridge:url(/ridge-${scheme === 'dark' ? 'ink' : 'paper'}.svg)`,
    `--border-subtle:${border}`,
    `--surface-tint:${subtle}`,
    `--accent-soft:${accentSoft}`,
    `--cool-soft:${coolSoft}`,
    ...values,
  ].join(';');
}

const light = declarations(paper, 'light');
export const themeStyles = `
:root{${declarations(ink, 'dark')};--ink-canvas:${ink['bg-canvas']};--glass-alpha:${glassOpacity * 100}%}
:root[data-theme="paper"]{${light}}
@media (prefers-color-scheme:light){:root:not([data-theme]){${light}}}
`;
