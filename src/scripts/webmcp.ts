interface Tool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args?: Record<string, unknown>) => Promise<{ content: { type: 'text'; text: string }[] }>;
  annotations: { readOnlyHint: true };
}
declare global {
  interface Navigator {
    modelContext?: { registerTool(tool: Tool): void };
  }
}
interface NotebookData {
  profile: { name: string; role: string; email: string; location: string; resume: { href: string }; github: string; linkedin: string };
  projects: { title: string; domain: string; outcome: string; stack: string[]; url: string }[];
}

let notebook: Promise<NotebookData> | undefined;
function readNotebook() {
  notebook ??= fetch('/notebook.json').then(response => {
    if (!response.ok) throw new Error('Notebook data unavailable');
    return response.json() as Promise<NotebookData>;
  }).catch(error => {
    notebook = undefined;
    throw error;
  });
  return notebook;
}

export function registerNotebookTools() {
  const register = navigator.modelContext?.registerTool;
  if (!register) return;
  const tools: Tool[] = [
    {
      name: 'list_notebook_projects',
      description: 'Read Mushtaq Ahmad’s portfolio projects. Optionally filter by skill or domain.',
      inputSchema: { type: 'object', properties: { skill: { type: 'string' } }, additionalProperties: false },
      annotations: { readOnlyHint: true },
      execute: async args => {
        const { projects } = await readNotebook();
        const skill = typeof args?.skill === 'string' ? args.skill.trim().toLowerCase() : '';
        const items = projects.filter(p => [p.title, p.domain, ...p.stack].join(' ').toLowerCase().includes(skill));
        return { content: [{ type: 'text', text: JSON.stringify(items) }] };
      },
    },
    {
      name: 'get_notebook_profile',
      description: 'Read the portfolio owner’s public background, contact links and résumé URL.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
      execute: async () => {
        const { profile } = await readNotebook();
        return { content: [{ type: 'text', text: JSON.stringify(profile) }] };
      },
    },
  ];
  for (const tool of tools) {
    try { register.call(navigator.modelContext, tool); } catch { /* Experimental API or a repeated registration. */ }
  }
}
