import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { profile } from '../data/profile';

export const GET: APIRoute = async ({ site }) => {
  const entries = (await getCollection('projects')).sort((a, b) => a.data.no.localeCompare(b.data.no));
  const projects = entries.map(({ id, data: { title, domain, outcome, stack } }) => ({
    title, domain, outcome, stack, url: new URL(`/projects/${id}`, site).href,
  }));
  return Response.json({ profile: { ...profile, resume: { ...profile.resume, href: new URL(profile.resume.href, site).href } }, projects });
};
