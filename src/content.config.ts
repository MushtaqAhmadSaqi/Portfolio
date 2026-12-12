import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const identifier = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const address = z.url({ protocol: /^https?$/ });
const link = z.object({ label: text, url: address });
const image = z.object({ name: identifier, alt: text, caption: text });
const evidence = z.object({ label: text, value: text, method: text });

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: text,
    no: text.regex(/^\d{2}$/),
    domain: text,
    year: text.optional(),
    term: text.optional(),
    outcome: text,
    role: text,
    team: text.optional(),
    stack: z.array(text).min(1),
    status: z.enum(['Live site', 'Source available', 'Private project']),
    links: z.array(link),
    home: z.boolean(),
    proof: text,
    count: text.optional(),
    preview: image.optional(),
    detail: image.optional(),
    demo: address.optional(),
    promptSchema: address.optional(),
    p95: evidence.optional(),
    monthlyActiveUsers: evidence.optional(),
    quotaWindow: evidence.optional(),
    indexBenchmark: evidence.optional(),
    diagram: z.object({
      nodes: z.array(z.object({
        id: identifier,
        label: text,
        sublabel: text,
        layer: text,
        detail: text,
      })).length(4),
      edges: z.array(z.object({ from: identifier, to: identifier, label: text })),
    }).refine(({nodes, edges}) => {
      const ids = new Set(nodes.map(node => node.id));
      return ids.size === nodes.length && edges.every(edge => edge.from !== edge.to && ids.has(edge.from) && ids.has(edge.to));
    }, 'Diagram edges must point to distinct, defined nodes.').optional(),
  }).refine(p => p.status === 'Private project' || p.links.length > 0,
    'Public projects require a source or live link.')
    .refine(p => !p.home || Boolean(p.preview), 'Featured projects need a cover.')
    .refine(p => !p.count || p.outcome.includes(p.count) || p.proof.includes(p.count),
      'A counter must match its source text.'),
});

export const collections = { projects };
