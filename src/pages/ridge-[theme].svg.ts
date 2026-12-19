import type { APIRoute } from 'astro';
import { ink, paper, type Palette } from '../lib/themes';
import { section } from '../lib/ridge-math';

export const getStaticPaths = () => [
  { params: { theme: 'ink' }, props: { colors: ink } },
  { params: { theme: 'paper' }, props: { colors: paper } },
];

// Procedural topographic contour study inspired by Skardu valleys.
// Serves as an instantaneous crisp fallback and reduced-motion artwork.
const { round } = Math;
export const GET: APIRoute<{ colors: Palette }> = ({ props: { colors } }) => {
  const isPaper = colors['bg-canvas'] === paper['bg-canvas'];
  const base = colors['bg-canvas'];
  const cool = colors.focus;
  const accent = colors.accent;
  const gridColor = isPaper ? '#151715' : '#89BFFF';
  const rows: string[] = [];

  for (let j = 0; j < 52; j++) {
    const t = j / 52;
    const points = Array.from({ length: 121 }, (_, i) => {
      const x = i * 6;
      return [x, round(section(x, t) * 2) / 2];
    });
    const path = 'M' + points.map(p => p.join(' ')).join('L');
    const isIndex = j === 0 || j === 10 || j === 22;
    const stroke = j === 0 ? accent : isIndex ? colors['text-primary'] : 'url(#ridge)';
    const opacity = j === 0 ? '0.92' : isIndex ? (0.48 - t * 0.25).toFixed(2) : (0.72 - t * 0.48).toFixed(2);
    const width = j === 0 ? '1.8' : isIndex ? '1.25' : '0.95';
    rows.push(`<path d="${path}V440H0Z" fill="${base}" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}"/>`);
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 440" width="720" height="440">
    <defs>
      <linearGradient id="ridge" x2="1" y2="1">
        <stop stop-color="${cool}" stop-opacity="0.85"/>
        <stop offset="0.52" stop-color="${colors['text-primary']}" stop-opacity="0.55"/>
        <stop offset="1" stop-color="${accent}" stop-opacity="0.72"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="32%" r="48%">
        <stop stop-color="${accent}" stop-opacity="${isPaper ? '0.12' : '0.14'}"/>
        <stop offset="0.55" stop-color="${cool}" stop-opacity="${isPaper ? '0.06' : '0.07'}"/>
        <stop offset="1" stop-color="${base}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M48 0H0V48" stroke="${gridColor}" stroke-opacity="${isPaper ? '0.07' : '0.08'}" fill="none"/>
      </pattern>
    </defs>
    <rect width="720" height="440" fill="url(#grid)"/>
    <circle cx="360" cy="145" r="260" fill="url(#glow)"/>
    <g fill="none" stroke="${cool}" stroke-opacity="${isPaper ? '0.28' : '0.22'}" stroke-dasharray="2 6">
      <line x1="358" y1="18" x2="358" y2="260"/>
      <line x1="60" y1="118" x2="660" y2="118"/>
    </g>
    <g fill="none" stroke="${colors['text-secondary']}" stroke-width="1.2" stroke-opacity="0.5">
      <path d="M108 72v12m-6-6h12M612 72v12m-6-6h12M232 32v10m-5-5h10M490 38v10m-5-5h10"/>
    </g>
    <g stroke-linejoin="round">${rows.join('')}</g>
    <circle cx="358" cy="54" r="3.5" fill="${base}" stroke="${accent}" stroke-width="2"/>
    <circle cx="516" cy="167" r="2.5" fill="${cool}"/>
    <circle cx="164" cy="188" r="2.5" fill="${cool}"/>
  </svg>`;

  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
