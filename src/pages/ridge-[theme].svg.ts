import type { APIRoute } from 'astro';
import { ink, paper, type Palette } from '../lib/themes';

export const getStaticPaths = () => [
  { params: { theme: 'ink' }, props: { colors: ink } },
  { params: { theme: 'paper' }, props: { colors: paper } },
];

// An imaginary relief study, built once per theme. Each section hides the
// lines behind it. The changing slope and spacing describe depth at rest.
const { sin, cos, exp, abs, round } = Math;
function section(x: number, t: number) {
  const ridge = (center: number, width: number, height: number) =>
    height * exp(-Math.pow(abs((x - center) / width), 1.22));
  const peak = ridge(358 - 99*t + 26*sin(7*t), 75 + t*65, 213);
  const east = ridge(516 + 74*t, 61, 100 + 29*sin(t*8));
  const west = ridge(164 - 66*t, 63, 79);
  const folds = 10*sin(x/27 + 5*t) + 5*cos(x/11 - t*8) + 3*sin(x/6 + t*9);
  return 267 + t*137 - (peak + east + west + folds) * Math.pow(1-t, 1.38)
    + 17*sin(x/67 - 7*t) * t;
}
export const GET: APIRoute<{colors: Palette}> = ({props: {colors}}) => {
  const paperMode = colors['bg-canvas'] === paper['bg-canvas'];
  const line = colors.focus;
  const base = colors['bg-canvas'];
  const sun = paperMode ? ink.accent : colors.accent;
  const rows = [];
  for (let j=0; j<54; j++) {
    const t = j/54;
    const points = Array.from({length:121}, (_,i) => {
      const x=i*6;
      return [x, round(section(x,t)*2)/2];
    });
    const path = 'M'+points.map(p=>p.join(' ')).join('L');
    rows.push(`<path d="${path}V440H0Z" fill="${base}" stroke="url(#ridge)" stroke-width="${j===0 ? 2 : 1.1}" stroke-opacity="${(1-t*.63).toFixed(2)}"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 440" width="720" height="440">
    <defs>
      <linearGradient id="ridge" x2="0" y2="1">
        <stop stop-color="${colors['text-primary']}"/><stop offset=".32" stop-color="${line}"/>
        <stop offset="1" stop-color="${line}" stop-opacity=".38"/>
      </linearGradient>
      <linearGradient id="sun" x2="0" y2="1">
        <stop stop-color="${sun}"/><stop offset="1" stop-color="${colors.accent}" stop-opacity=".42"/>
      </linearGradient>
      <radialGradient id="glow">
        <stop stop-color="${sun}" stop-opacity=".2"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="squares" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M48 0H0V48" stroke="${line}" stroke-opacity=".2" fill="none"/>
      </pattern>
    </defs>
    <rect width="720" height="440" fill="url(#squares)"/>
    <circle cx="461" cy="139" r="225" fill="url(#glow)"/>
    <circle cx="461" cy="139" r="90" fill="url(#sun)"/>
    <g fill="none" stroke="${colors.accent}" stroke-opacity=".52">
      <circle cx="461" cy="139" r="101" stroke-dasharray="1 4"/>
      <path d="M70 139H650M461 10V240" stroke-dasharray="3 6"/>
    </g>
    <g fill="none" stroke="${colors['text-secondary']}" stroke-width="1.4">
      <path d="M96 88v16m-8-8h16M624 88v16m-8-8h16M240 40v16m-8-8h16"/>
    </g>
    <g stroke-linejoin="round">${rows.join('')}</g>
  </svg>`;
  return new Response(svg,{headers:{'Content-Type':'image/svg+xml'}});
};
