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
