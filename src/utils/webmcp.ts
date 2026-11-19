import { siteContent } from '../data/content';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args?: Record<string, unknown>) => unknown;
}

interface NavigatorModelContext {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  provideContext?: (ctx: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Navigator {
    modelContext?: NavigatorModelContext;
  }
  interface Window {
    __WEBMCP_TOOLS__?: WebMcpToolDefinition[];
  }
}

export const webMcpTools: WebMcpToolDefinition[] = [
  {
    name: 'list_projects',
    description:
      'Returns all shipped engineering projects by Mushtaq Ahmad with roles, metrics, tech stacks, and live/GitHub URLs.',
    inputSchema: { type: 'object', properties: {} },
    execute: () =>
      siteContent.projects.map((p) => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        role: p.role,
        period: p.period,
        status: p.status,
        metrics: p.metrics,
        techTags: p.techTags,
        links: p.links,
      })),
  },
  {
    name: 'filter_projects_by_skill',
    description:
      'Filters Mushtaq Ahmad projects by technology, language, or category keyword (e.g., React, Gemini, Supabase, MongoDB, Java).',
    inputSchema: {
      type: 'object',
      properties: {
        skill: { type: 'string', description: 'Skill, framework, or category keyword' },
      },
      required: ['skill'],
    },
    execute: (args) => {
      const query = String(args?.skill ?? '').trim().toLowerCase();
      if (!query) return siteContent.projects;
      return siteContent.projects
        .filter(
          (p) =>
            p.category.toLowerCase().includes(query) ||
            p.techTags.some((t) => t.toLowerCase().includes(query)) ||
            p.title.toLowerCase().includes(query)
        )
        .map((p) => ({
          slug: p.slug,
          title: p.title,
          metrics: p.metrics,
          techTags: p.techTags,
          live: p.links.live,
        }));
    },
  },
  {
    name: 'get_developer_bio',
    description:
      'Returns verified biography, education (BS AI @ COMSATS Islamabad, CGPA 3.60/4.00), internship experience, and core skills.',
    inputSchema: { type: 'object', properties: {} },
    execute: () => ({
      name: siteContent.meta.fullName,
      location: siteContent.meta.location,
      hometown: siteContent.meta.hometown,
      status: siteContent.hero.currentStatus.primary,
      positioning: siteContent.hero.positioning,
      story: siteContent.about.storyParagraphs,
      toolbox: siteContent.toolbox.map((t) => ({
        tier: t.tier,
        skills: t.items.map((i) => i.name),
      })),
    }),
  },
  {
    name: 'get_contact_links',
    description:
      'Returns official contact email, phone, resume URL, GitHub, LinkedIn, and live platform links for Mushtaq Ahmad.',
    inputSchema: { type: 'object', properties: {} },
    execute: () => ({
      email: siteContent.meta.email,
      phone: siteContent.meta.phone,
      resumeUrl: siteContent.meta.resumeUrl,
      availability: siteContent.contact.availabilityNote,
      socials: siteContent.meta.socials,
    }),
  },
];

let registered = false;

export function registerWebMcpTools(): { nativeApiAvailable: boolean; toolCount: number } {
  if (typeof window === 'undefined') {
    return { nativeApiAvailable: false, toolCount: 0 };
  }

  window.__WEBMCP_TOOLS__ = webMcpTools;

  const modelContext = navigator.modelContext;
  const nativeApiAvailable = Boolean(
    modelContext &&
      (typeof modelContext.registerTool === 'function' ||
        typeof modelContext.provideContext === 'function')
  );

  if (nativeApiAvailable && !registered) {
    try {
      if (typeof modelContext?.provideContext === 'function') {
        modelContext.provideContext({ tools: webMcpTools });
      } else if (typeof modelContext?.registerTool === 'function') {
        for (const tool of webMcpTools) {
          modelContext.registerTool(tool);
        }
      }
      registered = true;
    } catch {
      // Graceful degradation if experimental WebMCP API rejects registration
    }
  }

  return { nativeApiAvailable, toolCount: webMcpTools.length };
}
