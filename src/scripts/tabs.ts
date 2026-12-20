// Keep focus, the active tab and its associated panel in sync.
export function bindTabs(root: HTMLElement, onSelect?: (id: string) => void) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const select = (button: HTMLButtonElement) => {
    for (const tab of tabs) {
      const active = tab === button;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      const panel = document.getElementById(tab.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !active;
    }
    onSelect?.(button.id);
  };
  tabs.forEach((tab, index) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const last = tabs.length - 1;
      const target = { ArrowLeft: index ? index - 1 : last, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
      if (!Object.hasOwn(target, event.key)) return;
      event.preventDefault();
      const next = tabs[target[event.key as keyof typeof target]]!;
      next.focus();
      select(next);
    });
  });
}
