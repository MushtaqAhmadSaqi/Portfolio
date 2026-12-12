import { getCollection } from 'astro:content';
import { existsSync } from 'node:fs';

export async function orderedProjects() {
  const entries = await getCollection('projects');
  const seen = new Set<string>();
  for (const { id, data: { no, preview } } of entries) {
    if (seen.has(no)) throw Error(`Duplicate project number ${no}`);
    seen.add(no);
    if (!/^[a-z0-9-]+$/.test(id)) throw Error(`Invalid project slug ${id}`);
    if (!preview) continue;
    for (const suffix of ['.avif', '.webp', '-540.avif', '-540.webp']) {
      if (!preview.alt.trim() || !existsSync(`public/media/${preview.name}${suffix}`)) {
        throw Error(`Missing project image or description for ${id}`);
      }
    }
  }
  return entries.sort((a, b) => a.data.no.localeCompare(b.data.no));
}
