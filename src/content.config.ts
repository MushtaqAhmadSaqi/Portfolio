import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), url: z.url({ protocol: /^https?$/ }) });
const evidence = z.object({ label: z.string(), value: z.string(), method: z.string().optional() });

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    no: z.string().regex(/^\d{2}$/),
    domain: z.string(),
    year: z.string().optional(),
    term: z.string().optional(),
    outcome: z.string(),
    role: z.string(),
    team: z.string().optional(),
    stack: z.array(z.string()).min(1),
    links: z.array(link).min(1),
    home: z.boolean(),
    proof: z.string(),
    count: z.string().optional(),
    preview: z.object({ name: z.string(), alt: z.string() }).optional(),
    demo: z.url().optional(),
    promptSchema: z.url().optional(),
    p95: evidence.optional(),
    monthlyActiveUsers: evidence.optional(),
    quotaWindow: evidence.optional(),
    indexBenchmark: evidence.optional(),
    diagram: z.object({
      nodes: z.array(z.object({
        id: z.string(),
        label: z.string(),
        sublabel: z.string(),
        layer: z.string(),
        detail: z.string(),
      })).length(4),
      edges: z.array(z.object({ from: z.string(), to: z.string(), label: z.string() })),
    }).refine(({nodes, edges}) => {
      const ids = new Set(nodes.map(node => node.id));
      return ids.size === nodes.length && edges.every(edge => ids.has(edge.from) && ids.has(edge.to));
    }, 'Diagram edges must point to distinct, defined nodes.').optional(),
  }),
});

export const collections = { projects };
