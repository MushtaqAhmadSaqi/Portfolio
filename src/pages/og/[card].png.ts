import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import sharp from 'sharp';
import { ink } from '../../lib/themes';
import { profile } from '../../data/profile';

interface Card { title: string; label: string; note: string }
const cards: Record<string, Card> = {
  home: { title: profile.name, label: profile.role, note: 'BS Artificial Intelligence · COMSATS University Islamabad' },
  work: { title: 'Work archive', label: 'Projects by Mushtaq Ahmad', note: 'Frontend engineering · Applied AI · Design' },
  about: { title: 'From Skardu to Islamabad.', label: 'About Mushtaq', note: profile.role },
  colophon: { title: 'Colophon', label: 'Design and engineering', note: 'Type, themes and the build behind The Lab Notebook.' },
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
const make = (type: 'div' | 'span', style: Record<string, string | number>, children: unknown) => ({
  type, props: { style, children },
});

export const GET: APIRoute<{ card: Card }> = async ({ props }) => {
  const { card } = props;
  const [serif, mono] = await fonts;
  const text = ink['text-primary'];
  const paper = ink['bg-canvas'];
  const { accent, rule } = ink;
  const detail = { fontFamily: 'Mono', fontSize: 21, color: ink['text-secondary'] };
  const block = make('div', {
    display: 'flex', height: '100%', width: '100%', flexDirection: 'column', justifyContent: 'space-between',
    padding: 67, backgroundColor: paper, color: text,
  }, [
    make('div', { ...detail, display: 'flex', justifyContent: 'space-between', borderBottom: `2px solid ${rule}`, paddingBottom: 24 }, [
      make('span', { color: accent }, 'THE LAB NOTEBOOK'),
      make('span', {}, 'MUSHTAQ AHMAD'),
    ]),
    make('div', { display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1000 }, [
      make('span', { ...detail, color: accent }, card.label.toUpperCase()),
      make('span', { fontFamily: 'Serif', fontSize: card.title.length > 22 ? 94 : 108, lineHeight: 1.03 }, card.title),
    ]),
    make('div', { ...detail, borderTop: `2px solid ${rule}`, paddingTop: 24 }, card.note),
  ]);
  const svg = await satori(block as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Serif', data: serif }, { name: 'Mono', data: mono }],
  });
  const buffer = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(buffer), { headers: { 'Content-Type': 'image/png' } });
};
