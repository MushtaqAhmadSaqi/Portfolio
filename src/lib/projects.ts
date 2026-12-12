import { getCollection } from 'astro:content';
import { existsSync } from 'node:fs';

export async function orderedProjects() {
  const entries = await getCollection('projects');
  const seen = new Set<string>();
  for (const { id, data: { no, preview, detail } } of entries) {
    if (seen.has(no)) throw Error(`Duplicate project number ${no}`);
    seen.add(no);
    if (!/^[a-z0-9-]+$/.test(id)) throw Error(`Invalid project slug ${id}`);
    for (const image of [preview, detail]) {
      if (!image) continue;
      for (const suffix of ['.avif', '.webp', '-540.avif', '-540.webp']) {
        const path = `public/media/${image.name}${suffix}`;
        if (!existsSync(path)) throw Error(`Missing image for ${id}: ${path}`);
      }
    }
  }
  return entries.sort((a, b) => a.data.no.localeCompare(b.data.no));
}
