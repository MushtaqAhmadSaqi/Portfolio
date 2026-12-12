import { orderedProjects } from '../lib/projects';
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const projects = await orderedProjects();
  const paths = ['/', '/work', '/about', '/colophon', ...projects.map(project => `/projects/${project.id}`)];
  const entries = paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
