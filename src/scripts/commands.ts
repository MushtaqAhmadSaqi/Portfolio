import { inkSpread } from './continuity';
import { createModal } from './modal';

const root = document.documentElement;
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));
const currentTheme = () => root.dataset.theme ?? (systemTheme.matches ? 'paper' : 'ink');
let pendingTheme: string | undefined;
let themeRevision = 0;

function updateThemeControl() {
  const isInk = currentTheme() === 'ink';
  for (const btn of themeButtons) {
    btn.setAttribute('aria-label', isInk ? 'Switch to Paper theme' : 'Switch to Ink theme');
    btn.title = isInk ? 'Switch to Paper theme' : 'Switch to Ink theme';
    btn.setAttribute('data-state', isInk ? 'on' : 'off');
  }
  const color = isInk
    ? document.querySelector<HTMLMetaElement>('meta[data-ink]')?.dataset.ink
    : document.querySelector<HTMLMetaElement>('meta[data-paper]')?.dataset.paper;
  if (root.dataset.theme && color) {
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
      meta.content = color;
    });
  }
}

function toggleTheme(source?: HTMLButtonElement) {
  const theme = (pendingTheme ?? currentTheme()) === 'ink' ? 'paper' : 'ink';
  const revision = ++themeRevision;
  pendingTheme = theme;
  inkSpread(source ?? themeButtons[0] ?? null, () => {
    if (revision !== themeRevision) return;
    pendingTheme = undefined;
    root.dataset.theme = theme;
    try { localStorage.setItem('notebook-theme', theme); } catch { /* Session preference still applies. */ }
    updateThemeControl();
  });
  return theme;
}

let toastTimer: number | undefined;
let copyTimer: number | undefined;
export function notify(message: string) {
  const toast = document.querySelector<HTMLElement>('#toast');
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.dataset.visible = '';
  toastTimer = window.setTimeout(() => {
    delete toast.dataset.visible;
    toast.textContent = '';
  }, 4200);
}

async function copyEmail(email: string, control?: HTMLButtonElement) {
  try {
    await navigator.clipboard.writeText(email);
    if (control) {
      window.clearTimeout(copyTimer);
      control.setAttribute('data-copied', '');
      copyTimer = window.setTimeout(() => control.removeAttribute('data-copied'), 1900);
    }
    notify('Email address copied to clipboard.');
  } catch {
    notify(`Copy this address: ${email}`);
  }
}

function fuzzyMatch(haystack: string, needle: string): boolean {
  if (!needle) return true;
  if (haystack.includes(needle)) return true;
  let hi = 0;
  for (let ni = 0; ni < needle.length; ni++) {
    hi = haystack.indexOf(needle[ni]!, hi);
    if (hi === -1) return false;
    hi++;
  }
  return true;
}

export function initCommands() {
  const dialog = document.querySelector<HTMLDialogElement>('#command-palette');
  const scrim = document.querySelector<HTMLElement>('[data-command-scrim]');
  const trigger = document.querySelector<HTMLButtonElement>('[data-command-open]');
  const copyButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-copy-email]'));

  if (themeButtons.length) {
    for (const btn of themeButtons) {
      btn.addEventListener('click', () => toggleTheme(btn));
    }
    systemTheme.addEventListener('change', updateThemeControl);
    updateThemeControl();
  }

  if (!dialog || !scrim) return;
  const email = dialog.dataset.email ?? '';
  const github = dialog.dataset.github ?? '';
  const linkedin = dialog.dataset.linkedin ?? '';
  const resumeHref = dialog.dataset.resume ?? '/resume.webp';

  for (const btn of copyButtons) {
    btn.hidden = false;
    btn.addEventListener('click', () => void copyEmail(email, btn));
  }

  const input = dialog.querySelector<HTMLInputElement>('#command-query');
  const search = dialog.querySelector<HTMLElement>('[data-command-search]');
  const empty = dialog.querySelector<HTMLElement>('.command-empty');
  const terminal = dialog.querySelector<HTMLElement>('[data-terminal]');
  const terminalForm = dialog.querySelector<HTMLFormElement>('[data-terminal-form]');
  const terminalInput = dialog.querySelector<HTMLInputElement>('#terminal-input');
  const output = dialog.querySelector<HTMLElement>('[data-terminal-output]');
  const options = Array.from(dialog.querySelectorAll<HTMLElement>('[data-command-option]'));
  const groups = Array.from(dialog.querySelectorAll<HTMLElement>('[data-command-group]'));
  if (!trigger || !input || !search || !empty || !terminal || !terminalInput || !output) return;

  const projectOptions = options.filter(option => option.dataset.href?.startsWith('/projects/'));
  const list = dialog.querySelector<HTMLElement>('.command-list');
  const searchable = options.map(option => ({
    option,
    text: [option.textContent, option.dataset.href, option.dataset.action, option.dataset.keywords]
      .join(' ')
      .toLowerCase(),
  }));

  let visible = options;
  let active = 0;
  let marked = options[0];
  let lastQuery = '';
  let resetTimer: number | undefined;

  const shortcut = trigger.querySelector('[data-shortcut]');
  if (shortcut && /Mac|iPhone|iPad/.test(navigator.userAgent)) {
    shortcut.textContent = '⌘K';
    trigger.setAttribute('aria-label', '⌘K Open command palette');
  }

  // Maintain links from previous single-page portfolio.
  const handleLegacyHash = () => {
    if (location.pathname !== '/') return;
    const legacy = location.hash.slice(1);
    const oldSections: Record<string, string> = {
      about: '/about',
      toolbox: '/about#toolbox',
      skills: '/about#toolbox',
      process: '/#approach',
    };
    const destination = Object.hasOwn(oldSections, legacy)
      ? oldSections[legacy]
      : projectOptions.find(option => option.dataset.href === `/projects/${legacy}`)?.dataset.href;
    if (destination) location.replace(destination);
  };
  handleLegacyHash();
  window.addEventListener('hashchange', handleLegacyHash);

  const mark = (index: number, scroll = false) => {
    active = index;
    const selected = visible[index];
    if (marked !== selected) {
      marked?.setAttribute('aria-selected', 'false');
      selected?.setAttribute('aria-selected', 'true');
      marked = selected;
    }
    if (selected) {
      input.setAttribute('aria-activedescendant', selected.id);
      if (scroll) selected.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const filter = () => {
    const query = input.value.trim().toLowerCase();
    if (query === lastQuery) return;
    lastQuery = query;
    const next: HTMLElement[] = [];
    const exact = searchable.some(item => item.text.includes(query));
    for (const item of searchable) {
      const match = exact ? item.text.includes(query) : fuzzyMatch(item.text, query);
      if (item.option.hidden === match) item.option.hidden = !match;
      if (match) next.push(item.option);
    }
    for (const group of groups) {
      const anyVisible = group.querySelector('[data-command-option]:not([hidden])') !== null;
      group.hidden = !anyVisible;
    }
    visible = next;
    empty.hidden = visible.length > 0;
    input.setAttribute('aria-expanded', String(dialog.open && visible.length > 0));
    mark(visible.length ? 0 : -1);
    if (list && dialog.open) list.scrollTop = 0;
  };

  const flushReset = () => {
    resetTimer = undefined;
    if (input.value || !terminal.hidden) {
      input.value = '';
      lastQuery = '__reset__';
      terminal.hidden = true;
      search.hidden = false;
      filter();
    }
    mark(0);
    if (list) list.scrollTop = 0;
  };

  const modal = createModal(dialog, scrim, {
    focusTarget: () => (terminal.hidden ? input : terminalInput),
    onBeforeOpen: () => {
      if (resetTimer !== undefined) {
        window.clearTimeout(resetTimer);
        flushReset();
      }
      input.setAttribute('aria-expanded', String(visible.length > 0));
    },
    onAfterClose: () => {
      input.setAttribute('aria-expanded', 'false');
      if (input.value || !terminal.hidden || active !== 0) {
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(flushReset, 170);
      }
    },
  });

  const showSearch = () => {
    terminal.hidden = true;
    search.hidden = false;
    input.value = '';
    lastQuery = '__reset__';
    filter();
    input.setAttribute('aria-expanded', String(visible.length > 0));
    input.focus();
  };

  const navigate = (href: string) => {
    if (href.startsWith('http://') || href.startsWith('https://')) {
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) {
      location.hash = url.hash;
      const section = document.getElementById(url.hash.slice(1));
      const heading = section?.querySelector<HTMLElement>('h1, h2') ?? section;
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        section?.scrollIntoView({ block: 'start' });
        modal.clearPreviousFocus();
      }
    } else {
      location.assign(url);
    }
  };

  const run = (option: HTMLElement) => {
    if (option.dataset.action === 'terminal') {
      input.setAttribute('aria-expanded', 'false');
      search.hidden = true;
      terminal.hidden = false;
      terminalInput.focus();
      return;
    }
    if (option.dataset.action === 'reel') {
      modal.close();
      if (document.querySelector('[data-reel-launch]')) {
        document.dispatchEvent(new CustomEvent('notebook:open-reel', { detail: { trigger } }));
      } else {
        navigate('/#showreel');
      }
      return;
    }
    modal.close();
    if (option.dataset.href) navigate(option.dataset.href);
    if (option.dataset.action === 'copy') void copyEmail(email);
    if (option.dataset.action === 'theme') toggleTheme();
  };

  trigger.addEventListener('click', () => modal.open(trigger));
  dialog.querySelector('[data-command-close]')?.addEventListener('click', () => modal.close());
  dialog.querySelector('[data-terminal-back]')?.addEventListener('click', showSearch);

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
      event.preventDefault();
      if (document.body.hasAttribute('data-menu-open')) return;
      if (modal.isOpen()) modal.close();
      else modal.open(trigger);
    }
  });

  input.addEventListener('input', filter);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !visible.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      mark((active + step + visible.length) % visible.length, true);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const option = visible[active];
      if (option) run(option);
    }
  });

  list?.addEventListener('click', event => {
    const option = event.target instanceof Element
      ? event.target.closest<HTMLElement>('[data-command-option]')
      : null;
    if (option) run(option);
  });

  terminalForm?.addEventListener('submit', event => {
    event.preventDefault();
    const raw = terminalInput.value.trim().slice(0, 120);
    terminalInput.value = '';
    if (!raw) return;
    const [verb, arg] = raw.toLowerCase().split(/\s+/, 2);
    if (verb === 'clear') {
      output.textContent = '';
      return;
    }
    if (verb === 'exit') {
      showSearch();
      modal.close();
      return;
    }
    let reply: string;
    switch (verb) {
      case 'help':
        reply = [
          'Core:     help · whoami · about · projects · skills · education · experience',
          'Actions:  lab · contact · resume · github · linkedin · theme · clear · exit',
          'Projects: ls · cat <slug>',
          'Extras:   skardu · terrain · coffee · quote',
        ].join('\n');
        break;
      case 'whoami':
        reply = `${dialog.dataset.name} — ${dialog.dataset.role}\nIslamabad, Pakistan (originally from Skardu, Gilgit-Baltistan)`;
        break;
      case 'about':
        reply = 'BS Artificial Intelligence at COMSATS University Islamabad (CGPA 3.60 / 4.00).\nCo-founder of OpenPrep (12,100+ MCQs) and creator of PromptDiet.';
        break;
      case 'projects':
      case 'ls':
        reply = projectOptions
          .map(o => `${(o.dataset.href?.split('/').pop() ?? '').padEnd(26)} ${o.querySelector('.command-item-hint')?.textContent ?? ''}`)
          .join('\n') + '\nTip: run `cat <slug>` to open a case study.';
        break;
      case 'cat': {
        const project = projectOptions.find(option => option.dataset.href?.split('/').pop() === arg);
        if (project) {
          modal.close();
          navigate(project.dataset.href ?? '/#work');
          return;
        }
        reply = 'Usage: cat <slug>. Run `projects` to list available slugs.';
        break;
      }
      case 'skills':
        reply = 'Frontend: React, JavaScript, TypeScript, HTML, CSS, Tailwind CSS, Vite\nAI:       Python, Gemini API, structured validation, prompt restructuring\nBackend:  FastAPI, Supabase, PostgreSQL, Node.js, Express, MongoDB, Java/Swing\nDesign:   WordPress, WooCommerce, Git, Vercel, graphic design';
        break;
      case 'education':
        reply = 'BS Artificial Intelligence — COMSATS University Islamabad (CGPA 3.60 / 4.00)\nGCI World AI Course — University of Tokyo · Matsuo & Iwasawa Lab (Oct 2026)';
        break;
      case 'experience':
        reply = '· Oct 2026        — GCI World AI Course (University of Tokyo)\n· Aug–Sep 2026    — Frontend Engineering Intern, Horquva LLC\n· Aug–Sep 2026    — Backend Internship Track, FlyRank\n· Mar 2026–now    — Co-founder & Frontend Dev, OpenPrep\n· Leadership      — Graphics Co-Head, COMSATS Innovation Society';
        break;
      case 'lab':
        modal.close();
        navigate('/#lab-log');
        return;
      case 'contact':
        reply = `Email:    ${email}\nGitHub:   ${github}\nLinkedIn: ${linkedin}`;
        break;
      case 'resume':
        modal.close();
        navigate(resumeHref);
        return;
      case 'github':
        modal.close();
        navigate(github);
        return;
      case 'linkedin':
        modal.close();
        navigate(linkedin);
        return;
      case 'theme':
        reply = `Switched theme → ${toggleTheme()}`;
        break;
      case 'skardu':
        reply = '35.29°N, 75.63°E — Where the mountains end and the portfolio begins.\nHigh-altitude valleys, cold streams, and the inspiration behind the hero terrain.';
        break;
      case 'terrain':
        reply = 'Hero terrain modes: [01] Terrain · [02] Wireframe · [03] Intelligence.\nTry the Generative Terrain studio in The Lab to tune seed, elevation & contour density.';
        break;
      case 'coffee':
        reply = 'Brewing... Actually, probably chai in Islamabad while debugging React state.';
        break;
      case 'quote':
        reply = '"I built the practice platform I wish I had while preparing for MDCAT." — Mushtaq Ahmad';
        break;
      default:
        reply = `Command not found: ${verb}. Type 'help' for available commands.`;
    }
    output.textContent = `${output.textContent?.slice(-3600) ?? ''}\n\nmushtaq@portfolio:~$ ${raw}\n${reply}`.trim();
    output.scrollTop = output.scrollHeight;
  });
}
