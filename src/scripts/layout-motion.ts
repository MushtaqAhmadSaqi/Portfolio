import { durations, useReducedMotion } from './motion-tokens';

const reduce = useReducedMotion();
const active = new Map<Element, Animation>();
reduce.addEventListener('change', () => {
  if (reduce.matches) for (const effect of active.values()) effect.cancel();
});
const measureTop = (items: HTMLElement[]) => new Map(items.filter(item => !item.hidden).map(item =>
  [item, item.getBoundingClientRect().top] as const));

function animate(item: HTMLElement, frames: Keyframe[], duration: number = durations.base) {
  active.get(item)?.cancel();
  if (reduce.matches || document.hidden || !item.animate) return;
  const effect = item.animate(frames, {
    duration,
    easing: getComputedStyle(document.documentElement).getPropertyValue('--spring-smooth').trim() || 'cubic-bezier(0.2, 0, 0, 1)',
  });
  active.set(item, effect);
  void effect.finished.catch(() => {}).finally(() => {
    if (active.get(item) === effect) active.delete(item);
  });
}

export function flipRows(items: HTMLElement[], list: HTMLElement, mutate: () => void) {
  if (reduce.matches || document.hidden) {
    mutate();
    return;
  }
  const viewport = list.getBoundingClientRect();
  const footer = list.parentElement?.querySelector<HTMLElement>('.command-help');
  const footerStart = footer?.getBoundingClientRect().top;
  const before = measureTop(items);
  const lastHeight = viewport.height;
  mutate();
  const nextHeight = list.getBoundingClientRect().height;
  const after = measureTop(items);
  const footerEnd = footer?.getBoundingClientRect().top;
  for (const [item, end] of after) {
    if (end > viewport.top + Math.max(lastHeight, nextHeight) + 46) continue;
    const start = before.get(item);
    const y = start === undefined ? 6 : Math.max(-48, Math.min(48, start - end));
    if (Math.abs(y) < 2) continue;
    animate(item, [{ transform: `translateY(${y}px)`, opacity: start === undefined ? .65 : 1 },
      { transform: 'none', opacity: 1 }]);
  }
  if (nextHeight > lastHeight + 4) {
    animate(list, [{ clipPath: `inset(0 0 ${nextHeight - lastHeight}px 0)` }, { clipPath: 'inset(0)' }]);
  }
  if (footer && footerStart !== undefined && footerEnd !== undefined && Math.abs(footerStart - footerEnd) > 4) {
    const offset = Math.max(-48, Math.min(48, footerStart - footerEnd));
    animate(footer, [{ transform: `translateY(${offset}px)`, opacity: .55 }, { transform: 'none', opacity: 1 }]);
  }
}

export function initDisclosureMotion() {
  const groups = document.querySelectorAll<HTMLElement>('[data-disclosure-group]');
  for (const group of groups) {
    const items = Array.from(group.querySelectorAll<HTMLElement>(':scope > li, :scope > details'));
    let before = new Map<HTMLElement, number>();
    const snapshot = () => {
      if (!reduce.matches) before = measureTop(items);
    };
    group.addEventListener('pointerdown', snapshot, { passive: true });
    group.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') snapshot(); });
    group.addEventListener('toggle', event => {
      if (!(event.target instanceof HTMLDetailsElement) || reduce.matches || document.hidden) return;
      const detail = event.target;
      const content = detail.querySelector<HTMLElement>('[data-disclosure-content]');
      const after = measureTop(items);
      if (detail.open && content) animate(content, [{ clipPath: 'inset(0 0 100% 0)', opacity: .7 },
        { clipPath: 'inset(0)', opacity: 1 }]);
      for (const [item, end] of after) {
        const start = before.get(item);
        if (start === undefined || Math.abs(start - end) < 2) continue;
        animate(item, [{ transform: `translateY(${start - end}px)` }, { transform: 'none' }]);
      }
      before = new Map();
    }, true);
  }
}
