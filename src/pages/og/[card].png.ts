import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import sharp from 'sharp';
import { ink } from '../../lib/themes';
import { profile } from '../../data/profile';
import { section } from '../../lib/ridge-math';

interface Card { title: string; label: string; note: string }
const cards: Record<string, Card> = {
  home: { title: profile.name, label: profile.role, note: 'Islamabad, Pakistan · Co-founder of OpenPrep · Creator of PromptDiet' },
  work: { title: 'Work archive', label: 'Selected engineering projects', note: 'Applied AI · Education · Regional Commerce · Systems' },
  about: { title: 'From Skardu to Islamabad.', label: 'About Mushtaq Ahmad', note: profile.role },
  colophon: { title: 'Colophon', label: 'Design system & engineering', note: 'Ink & Paper palettes · Procedural terrain · Built with Astro' },
};

export async function getStaticPaths() {
  const projects = await getCollection('projects');
  return [
    ...Object.entries(cards).map(([id, card]) => ({ params: { card: id }, props: { card } })),
    ...projects.map(({ id, data }) => ({
      params: { card: id },
      props: { card: { title: data.title, label: `Case study ${data.no} / ${data.domain}`, note: data.proof } },
    })),
  ];
}

const resolveFont = createRequire(import.meta.url).resolve;
const fonts = Promise.all([
  readFile(resolveFont('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff')),
  readFile(resolveFont('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff')),
]);

function buildContourOverlay(): string {
  const lines: string[] = [];
  for (let j = 0; j < 20; j++) {
    const t = j / 20;
    const pts = Array.from({ length: 61 }, (_, i) => {
      const x = i * 12;
      return `${x},${Math.round(section(x, t) * 1.12 + 120)}`;
    });
    const stroke = j === 0 ? '#C5F86F' : j % 5 === 0 ? '#89BFFF' : '#2E3540';
    const opacity = j === 0 ? 0.72 : (0.45 - t * 0.28).toFixed(2);
    lines.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${j === 0 ? 2 : 1}" stroke-opacity="${opacity}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 720 630">${lines.join('')}</svg>`;
}

const make = (type: string, style: Record<string, string | number>, children: unknown) => ({
  type, props: { style, children },
});

export const GET: APIRoute<{ card: Card }> = async ({ props }) => {
  const { card } = props;
  const [serif, mono] = await fonts;
  const detail = { fontFamily: 'Mono', fontSize: 19, color: ink['text-secondary'] };
  const block = make('div', {
    display: 'flex', height: '100%', width: '100%', flexDirection: 'column', justifyContent: 'space-between',
    padding: 64, backgroundColor: ink['bg-canvas'], color: ink['text-primary'], position: 'relative',
  }, [
    make('div', { ...detail, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${ink.rule}`, paddingBottom: 22 }, [
      make('span', { display: 'flex', alignItems: 'center', gap: 14, color: ink.accent }, 'MA  /  MUSHTAQ AHMAD'),
      make('span', { color: ink.focus }, 'ISLAMABAD, PK'),
    ]),
    make('div', { display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 960, paddingTop: 20, paddingBottom: 40 }, [
      make('span', { ...detail, color: ink.accent, letterSpacing: '0.08em' }, card.label.toUpperCase()),
      make('span', { fontFamily: 'Serif', fontSize: card.title.length > 22 ? 88 : 112, lineHeight: 0.98, letterSpacing: '-0.02em' }, card.title),
    ]),
    make('div', { ...detail, display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${ink.rule}`, paddingTop: 22 }, [
      make('span', {}, card.note),
      make('span', { color: ink.accent }, 'mushtaqahmad.vercel.app'),
    ]),
  ]);

  const svg = await satori(block as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Serif', data: serif }, { name: 'Mono', data: mono }],
  });

  const basePng = await sharp(Buffer.from(svg)).png().toBuffer();
  const contourOverlay = Buffer.from(buildContourOverlay());
  const finalPng = await sharp(basePng)
    .composite([{ input: contourOverlay, top: 0, left: 320, blend: 'screen' }])
    .png()
    .toBuffer();

  return new Response(new Uint8Array(finalPng), { headers: { 'Content-Type': 'image/png' } });
};
