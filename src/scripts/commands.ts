import { inkSpread } from './continuity';

const root = document.documentElement;
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
const themeButton = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const currentTheme = () => root.dataset.theme ?? (systemTheme.matches ? 'paper' : 'ink');
let pendingTheme: string | undefined;
let themeRevision = 0;

function updateThemeControl() {
  const ink = currentTheme() === 'ink';
  if (themeButton) {
    themeButton.setAttribute('aria-label', ink ? 'Switch to Paper theme' : 'Switch to Ink theme');
    themeButton.title = ink ? 'Switch to Paper theme' : 'Switch to Ink theme';
    themeButton.setAttribute('data-state', ink ? 'on' : 'off');
  }
  if (root.dataset.theme) {
    const color = ink
      ? document.querySelector<HTMLMetaElement>('meta[data-ink]')?.dataset.ink
      : document.querySelector<HTMLMetaElement>('meta[data-paper]')?.dataset.paper;
    if (color) document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
      meta.content = color;
    });
  }
}

function toggleTheme() {
  const theme = (pendingTheme ?? currentTheme()) === 'ink' ? 'paper' : 'ink';
  const revision = ++themeRevision;
  pendingTheme = theme;
  inkSpread(themeButton, () => {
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
function notify(message: string) {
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
      copyTimer = window.setTimeout(() => control.removeAttribute('data-copied'), 1700);
    }
    notify('Email address copied.');
  } catch {
    notify(`Copy this address: ${email}`);
  }
}

export function initCommands() {
  const dialog = document.querySelector<HTMLDialogElement>('#command-palette');
  const trigger = document.querySelector<HTMLButtonElement>('[data-command-open]');
  const copyButton = document.querySelector<HTMLButtonElement>('[data-copy-email]');
  if (themeButton) {
    themeButton.addEventListener('click', toggleTheme);
    systemTheme.addEventListener('change', updateThemeControl);
    updateThemeControl();
  }
  if (!dialog) return;
  const email = dialog.dataset.email ?? '';
  if (copyButton) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', () => void copyEmail(email, copyButton));
  }

  const input = dialog.querySelector<HTMLInputElement>('#command-query');
  const search = dialog.querySelector<HTMLElement>('[data-command-search]');
  const empty = dialog.querySelector<HTMLElement>('.command-empty');
  const terminal = dialog.querySelector<HTMLElement>('[data-terminal]');
  const terminalForm = dialog.querySelector<HTMLFormElement>('[data-terminal-form]');
  const terminalInput = dialog.querySelector<HTMLInputElement>('#terminal-input');
  const output = dialog.querySelector<HTMLElement>('[data-terminal-output]');
  const options = Array.from(dialog.querySelectorAll<HTMLElement>('[data-command-option]'));
  if (!trigger || !input || !search || !empty || !terminal || !terminalInput || !output) return;
  const projectOptions = options.filter(option => option.dataset.href?.startsWith('/projects/'));
  const list = dialog.querySelector<HTMLElement>('.command-list');
  const searchable = options.map(option => ({
    option,
    text: [option.textContent, option.dataset.href, option.dataset.action].join(' ').toLowerCase(),
  }));
  let visible = options;
  let active = 0;
  let marked = options[0];
  let previousFocus: HTMLElement | null = null;
  const shortcut = trigger.querySelector('[data-shortcut]');
  if (shortcut && /Mac|iPhone|iPad/.test(navigator.userAgent)) {
    shortcut.textContent = '⌘ K';
    trigger.setAttribute('aria-label', '⌘ K Open command palette');
  }

  // Maintain links from the previous single-page portfolio.
  const handleLegacyHash = () => {
    if (location.pathname !== '/') return;
    const legacy = location.hash.slice(1);
    const oldSections: Record<string, string> = {
      about: '/about',
      toolbox: '/about#toolbox',
      skills: '/about#toolbox',
      process: '/#approach',
    };
    const destination = Object.hasOwn(oldSections, legacy) ? oldSections[legacy] :
      projectOptions.find(option => option.dataset.href === legacy)?.dataset.href;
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
    const next = searchable.filter(item => item.text.includes(query)).map(item => item.option);
    if (next.length === visible.length && next.every((option, index) => option === visible[index])) return;
    for (const option of options) {
      const hidden = !next.includes(option);
      if (option.hidden !== hidden) option.hidden = hidden;
    }
    visible = next;
    empty.hidden = visible.length > 0;
    input.setAttribute('aria-expanded', String(dialog.open && visible.length > 0));
    mark(visible.length ? 0 : -1);
    if (list && dialog.open) list.scrollTop = 0;
  };

  const showSearch = () => {
    terminal.hidden = true;
    search.hidden = false;
    input.value = '';
    filter();
    input.focus();
  };

  const open = () => {
    previousFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement : trigger;
    input.setAttribute('aria-expanded', String(visible.length > 0));
    dialog.showModal();
  };

  const navigate = (href: string) => {
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) {
      location.hash = url.hash;
      const section = document.getElementById(url.hash.slice(1));
      const heading = section?.querySelector<HTMLElement>('h1, h2') ?? section;
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        section?.scrollIntoView({ block: 'start' });
        previousFocus = null;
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
    dialog.close();
    if (option.dataset.href) navigate(option.dataset.href);
    if (option.dataset.action === 'copy') void copyEmail(email);
    if (option.dataset.action === 'theme') toggleTheme();
  };

  trigger.addEventListener('click', open);
  dialog.querySelector('[data-command-close]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-terminal-back]')?.addEventListener('click', showSearch);
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    if (input.value || !terminal.hidden) {
      input.value = '';
      terminal.hidden = true;
      search.hidden = false;
      filter();
    }
    mark(0);
    input.setAttribute('aria-expanded', 'false');
    if (previousFocus && document.activeElement !== previousFocus) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll<HTMLElement>('button, input')]
      .filter(control => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    const from = event.shiftKey ? first : last;
    const to = event.shiftKey ? last : first;
    if (to && document.activeElement === from) {
      event.preventDefault();
      to.focus();
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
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
  for (const option of options) option.addEventListener('click', () => run(option));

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
    let reply: string;
    switch (verb) {
      case 'whoami': reply = `${dialog.dataset.name} · ${dialog.dataset.role}`; break;
      case 'ls': reply = projectOptions.map(option => option.dataset.href?.split('/').pop()).join('\n'); break;
      case 'cat': {
        const project = projectOptions.find(option => option.dataset.href?.split('/').pop() === arg);
        if (project) {
          dialog.close();
          navigate(project.dataset.href ?? '/#work');
          return;
        }
        reply = 'Enter a project slug shown by ls.';
        break;
      }
      case 'contact': reply = email; break;
      case 'theme': reply = `Theme: ${toggleTheme()}`; break;
      case 'help': reply = 'whoami · ls · cat <slug> · contact · theme · clear · help'; break;
      default: reply = 'Unknown command. Try help.';
    }
    output.textContent = `${output.textContent?.slice(-3500) ?? ''}\n$ ${raw}\n${reply}`.trim();
    output.scrollTop = output.scrollHeight;
  });
}
