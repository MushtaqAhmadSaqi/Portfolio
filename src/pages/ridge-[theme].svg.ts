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

  for (let j = 0; j < 62; j++) {
    const t = j / 62;
    const points = Array.from({ length: 121 }, (_, i) => {
      const x = i * 6;
      return [x, round(section(x, t) * 2) / 2];
    });
    const path = 'M' + points.map(p => p.join(' ')).join('L');
    const isIndex = j % 12 === 0;
    const stroke = j === 0 ? accent : isIndex ? colors['text-primary'] : 'url(#ridge)';
    const opacity = j === 0 ? '0.92' : isIndex ? (0.92 - t * 0.4).toFixed(2) : (0.85 - t * 0.48).toFixed(2);
    const width = j === 0 ? '1.8' : isIndex ? '1.25' : '1.15';
    rows.push(`<path d="${path}L740 450L-20 450" fill="${base}" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}"/>`);
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 440" width="720" height="440">
    <defs>
      <linearGradient id="ridge" x2="1" y2="0">
        <stop stop-color="${cool}" stop-opacity="0.85"/>
        <stop offset="0.52" stop-color="${colors['text-primary']}" stop-opacity="1"/>
        <stop offset="1" stop-color="${accent}" stop-opacity="0.72"/>
      </linearGradient>
      <pattern id="grid" width="60" height="60" y="20" patternUnits="userSpaceOnUse">
        <path d="M60 0H0V60" stroke="${gridColor}" stroke-opacity="${isPaper ? '0.07' : '0.08'}" fill="none"/>
      </pattern>
    </defs>
    <rect width="720" height="440" fill="url(#grid)"/>
    <g fill="none" stroke="${colors['text-secondary']}" stroke-width="1.2" stroke-opacity="0.5">
      <path d="M60 135v10m-5-5h10M660 135v10m-5-5h10M180 75v10m-5-5h10M540 75v10m-5-5h10"/>
    </g>
    <g stroke-linejoin="round">${rows.join('')}</g>
    <circle cx="358" cy="${section(358, 0)}" r="3.5" fill="${base}" stroke="${accent}" stroke-width="2"/>
  </svg>`;

  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
