// Build-time source for browser chrome, CSS, share cards and the Colophon.
export const ink = {
  'bg-canvas': '#101619',
  'surface-1': '#182125',
  'surface-raised': '#202b30',
  'text-primary': '#f5f3eb',
  'text-secondary': '#b5c3c5',
  rule: '#354348',
  'control-line': '#84969a',
  accent: '#f6ae77',
  'accent-hover': '#ffc799',
  'on-accent': '#20160e',
  focus: '#99dcdd',
  'status-success': '#8cd4a4',
  'status-error': '#ffa598',
};
export type Palette = typeof ink;
export const paper: Palette = {
  'bg-canvas': '#f7f5ef',
  'surface-1': '#edefea',
  'surface-raised': '#fffffc',
  'text-primary': '#152125',
  'text-secondary': '#465c61',
  rule: '#d2d9d5',
  'control-line': '#677b7f',
  accent: '#933e16',
  'accent-hover': '#75300e',
  'on-accent': '#fffffc',
  focus: '#00666b',
  'status-success': '#256342',
  'status-error': '#a42930',
};

export const glassOpacity = 0.94;

function declarations(colors: Palette, scheme: 'dark' | 'light') {
  const values = Object.entries(colors).map(([key, value]) => `--${key}:${value}`);
  return [`color-scheme:${scheme}`, `--ridge:url(/ridge-${scheme === "dark" ? "ink" : "paper"}.svg)`, ...values].join(';');
}

const light = declarations(paper, 'light');
export const themeStyles = `
:root{${declarations(ink, 'dark')};--ink-canvas:${ink['bg-canvas']};--glass-alpha:${glassOpacity * 100}%}
:root[data-theme="paper"]{${light}}
@media (prefers-color-scheme:light){:root:not([data-theme]){${light}}}
`;
