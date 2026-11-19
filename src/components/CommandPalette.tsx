import React, { useEffect, useRef, useState } from 'react';
import type { ProjectCategory, SiteContent, ThemeMode } from '../types';
import { webMcpTools } from '../utils/webmcp';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  content: SiteContent;
  theme: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
  onNavigate: (anchor: string) => void;
  onFilterCategory: (cat: ProjectCategory) => void;
  onOpenProject: (slug: string) => void;
  onOpenShowreel: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  content,
  theme,
  onSelectTheme,
  onNavigate,
  onFilterCategory,
  onOpenProject,
  onOpenShowreel,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'palette' | 'terminal'>('palette');
  const [query, setQuery] = useState('');
  const [termLines, setTermLines] = useState<string[]>([
    'mushtaq@islamabad:~$ help',
    'Commands: whoami | ls | cat <slug> | skills | theme <dark|light|xray> | contact | webmcp | clear | help',
  ]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const actions = [
    {
      id: 'jump-work',
      label: 'Jump to Selected Work',
      hint: '#work',
      run: () => onNavigate('#work'),
    },
    {
      id: 'jump-log',
      label: 'Jump to Lab Log',
      hint: '#lab-log',
      run: () => onNavigate('#lab-log'),
    },
    {
      id: 'jump-toolbox',
      label: 'Jump to Toolbox',
      hint: '#toolbox',
      run: () => onNavigate('#toolbox'),
    },
    {
      id: 'jump-about',
      label: 'Jump to About',
      hint: '#about',
      run: () => onNavigate('#about'),
    },
    {
      id: 'jump-contact',
      label: 'Jump to Contact',
      hint: '#contact',
      run: () => onNavigate('#contact'),
    },
    {
      id: 'play-showreel',
      label: 'Play Animated Showreel (14s)',
      hint: 'Video / Canvas',
      run: () => onOpenShowreel(),
    },
    {
      id: 'toggle-xray',
      label: theme === 'xray' ? 'Exit Blueprint / X-Ray Mode' : 'Toggle Blueprint / X-Ray Wireframe Mode',
      hint: 'Shift+X',
      run: () => onSelectTheme(theme === 'xray' ? 'dark' : 'xray'),
    },
    {
      id: 'theme-dark',
      label: 'Switch to Crafted Dark Mode',
      hint: 'Theme',
      run: () => onSelectTheme('dark'),
    },
    {
      id: 'theme-light',
      label: 'Switch to Editorial Light Mode',
      hint: 'Theme',
      run: () => onSelectTheme('light'),
    },
    {
      id: 'filter-ai',
      label: 'Filter Projects: AI',
      hint: 'Category',
      run: () => {
        onFilterCategory('AI');
        onNavigate('#work');
      },
    },
    {
      id: 'filter-systems',
      label: 'Filter Projects: Systems',
      hint: 'Category',
      run: () => {
        onFilterCategory('SYSTEMS');
        onNavigate('#work');
      },
    },
    {
      id: 'copy-contact',
      label: 'Copy Contact & Resume Snippet',
      hint: 'Clipboard',
      run: () => {
        const snippet = `${content.meta.fullName} — ${content.hero.currentStatus.primary}\nEmail: ${content.meta.email}\nGitHub: ${content.meta.socials.github}\nLinkedIn: ${content.meta.socials.linkedin}`;
        void navigator.clipboard?.writeText(snippet);
      },
    },
    ...content.projects.map((p) => ({
      id: `proj-${p.slug}`,
      label: `Open Case Study: ${p.title}`,
      hint: p.category,
      run: () => onOpenProject(p.slug),
    })),
  ];

  const filtered = query.trim()
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(query.toLowerCase()) ||
          a.hint.toLowerCase().includes(query.toLowerCase())
      )
    : actions;

  const executeTerminal = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const parts = cmd.split(/\s+/);
    const head = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();
    const next: string[] = [`mushtaq@islamabad:~$ ${cmd}`];

    if (head === 'clear') {
      setTermLines([]);
      return;
    } else if (head === 'help') {
      next.push(
        'whoami               — Developer identity & education',
        'ls                   — List shipped projects',
        'cat <slug>           — Inspect project (openprep, comsatsprephub, edulearn, hotel-management-system)',
        'skills               — Print technical toolbox tiers',
        'theme <dark|light|xray> — Switch theme mode',
        'contact              — Show email, GitHub & LinkedIn',
        'webmcp               — List registered WebMCP client tools',
        'clear                — Clear output'
      );
    } else if (head === 'whoami') {
      next.push(
        `${content.meta.fullName} (${content.meta.location})`,
        content.hero.currentStatus.primary,
        content.hero.positioning
      );
    } else if (head === 'ls') {
      for (const p of content.projects) {
        next.push(`${p.slug.padEnd(26)} [${p.category}]  ${p.metrics}`);
      }
    } else if (head === 'cat') {
      const match = content.projects.find(
        (p) => p.slug === arg || p.title.toLowerCase().includes(arg)
      );
      if (match) {
        next.push(
          `${match.title} — ${match.role} (${match.period})`,
          `Stack: ${match.techTags.join(', ')}`,
          `Summary: ${match.caseStudy.engineerDeepDive}`,
          `Live/Repo: ${match.links.live}`
        );
      } else {
        next.push(`cat: ${arg || '<missing>'}: no matching project slug. Try: ls`);
      }
    } else if (head === 'skills') {
      for (const t of content.toolbox) {
        next.push(`${t.tier}: ${t.items.map((i) => i.name).join(' · ')}`);
      }
    } else if (head === 'theme') {
      if (arg === 'dark' || arg === 'light' || arg === 'xray') {
        onSelectTheme(arg);
        next.push(`Theme switched to "${arg}".`);
      } else {
        next.push(`Usage: theme <dark|light|xray> (current: ${theme})`);
      }
    } else if (head === 'contact') {
      next.push(
        `Email:    ${content.meta.email}`,
        `Phone:    ${content.meta.phone}`,
        `GitHub:   ${content.meta.socials.github}`,
        `LinkedIn: ${content.meta.socials.linkedin}`
      );
    } else if (head === 'webmcp') {
      for (const tool of webMcpTools) {
        next.push(`${tool.name}() — ${tool.description}`);
      }
    } else {
      next.push(`zsh: command not found: ${head}. Type "help".`);
    }

    setTermLines((prev) => [...prev, ...next]);
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-modal"
      aria-label="Command palette and mini terminal"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current.close();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <div className="segmented-control" role="tablist" aria-label="Command interface mode">
          <button
            type="button"
            role="tab"
            className="segmented-option"
            aria-selected={mode === 'palette'}
            onClick={() => setMode('palette')}
          >
            Command palette
          </button>
          <button
            type="button"
            role="tab"
            className="segmented-option"
            aria-selected={mode === 'terminal'}
            onClick={() => setMode('terminal')}
          >
            Mini terminal
          </button>
        </div>

        <button
          type="button"
          className="icon-close-btn"
          onClick={() => dialogRef.current?.close()}
        >
          Esc ✕
        </button>
      </div>

      {mode === 'palette' ? (
        <div>
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Type a command, section, project, or 'xray'..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search commands"
          />
          <ul className="cmd-list">
            {filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="cmd-item-btn"
                  onClick={() => {
                    item.run();
                    dialogRef.current?.close();
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {item.hint}
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 ? (
              <li style={{ padding: '1rem 1.5rem', color: 'var(--ink-muted)' }}>
                No matching commands. Switch to Mini terminal to run shell commands.
              </li>
            ) : null}
          </ul>
        </div>
      ) : (
        <div>
          <div className="terminal-output" role="log" aria-live="polite">
            {termLines.join('\n')}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeTerminal(query);
              setQuery('');
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="cmd-input"
              placeholder="mushtaq@islamabad:~$ whoami"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Terminal command input"
            />
          </form>
        </div>
      )}
    </dialog>
  );
};

export default CommandPalette;
