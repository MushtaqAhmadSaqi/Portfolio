import { spring } from 'motion-dom';
import { springs, usePointerFine, useReducedMotion } from './motion-tokens';

type Axis = { value: number; goal: number; time: number; painted?: string; sample?: ReturnType<typeof spring> };
type Target = {
  anchor: HTMLElement;
  face: HTMLElement;
  light: HTMLElement;
  pull: boolean;
  drift: boolean;
  axes: Axis[];
  rect?: DOMRect;
  edgeWidth?: number;
  lit: boolean;
};
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function enablePointerMotion() {
  const fine = usePointerFine();
  const reduce = useReducedMotion();
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic], [data-spotlight]')).map(anchor => {
    const pull = anchor.hasAttribute('data-magnetic');
    const drift = anchor.dataset.spotlight === 'preview';
    const face = anchor.querySelector<HTMLElement>('.magnetic-face') ?? anchor;
    return { anchor, face, light: anchor.querySelector<HTMLElement>('.command-pane, .edge-light') ?? anchor,
      pull, drift, axes: Array.from({ length: pull ? 2 : drift ? 4 : 0 }, () => ({ value: 0, goal: 0, time: 0 })),
      lit: false } satisfies Target as Target;
  });
  if (!targets.length) return;
  let frame = 0;
  let pointer: { x: number; y: number } | undefined;
  let previous: { x: number; y: number } | undefined;
  let measure = true;
  let newPoint = false;

  const tick = (now: number) => {
    frame = 0;
    if (measure && pointer) {
      for (const target of targets) {
        target.rect = target.anchor.closest<HTMLElement>('[data-motion-row]')?.getBoundingClientRect() ??
          target.anchor.getBoundingClientRect();
        if (target.drift) target.edgeWidth = target.anchor.clientWidth;
      }
      measure = false;
    }
    const dx = pointer && previous ? clamp(pointer.x - previous.x, 40) : 0;
    const dy = pointer && previous ? clamp(pointer.y - previous.y, 40) : 0;
    let unsettled = false;
    for (const target of targets) {
      const { rect, anchor, face, light, pull, drift, axes } = target;
      const x = rect && pointer ? pointer.x - rect.left : Infinity;
      const y = rect && pointer ? pointer.y - rect.top : Infinity;
      const eligible = Boolean(rect && pointer && rect.width && rect.height &&
        (!anchor.matches('dialog:not([open])')));
      const inside = Boolean(eligible && rect && x >= 0 && x <= rect.width && y >= 0 && y <= rect.height);
      const edge = eligible && rect ? Math.hypot(Math.max(0, -x, x - rect.width), Math.max(0, -y, y - rect.height)) : Infinity;
      const proximity = Math.max(0, 1 - edge / 80);
      const rx = rect && eligible ? x - rect.width / 2 : 0;
      const ry = rect && eligible ? y - rect.height / 2 : 0;
      if (target.lit !== inside) {
        light.style.setProperty('--spot-opacity', inside ? '1' : '0');
        target.lit = inside;
      }
      if (inside && rect && newPoint) {
        if (drift) {
          const center = x / rect.width * (target.edgeWidth ?? 0);
          light.style.transform = `translate3d(${Math.round(center - 84)}px, 0, 0)`;
        } else {
          light.style.setProperty('--mx', `${clamp(x / rect.width * 100, 100)}%`);
          light.style.setProperty('--my', `${clamp(y / rect.height * 100, 100)}%`);
        }
      }
      let moving = false;
      let offset = false;
      let changed = false;
      const goals = pull ? [clamp(rx * .09 * proximity, 6), clamp(ry * .09 * proximity, 6)] :
        drift && inside ? [clamp(rx * .012, 6), clamp(ry * .02, 5), clamp(-dy * .075, 3), clamp(dx * .075, 3)] : [];
      axes.forEach((axis, index) => {
        const goal = goals[index] ?? 0;
        if (axis.sample) {
          const result = axis.sample.next(now - axis.time);
          axis.value = result.value;
          if (result.done) axis.sample = undefined;
        }
        if (Math.abs(goal - axis.goal) > .08) {
          const elapsed = Math.max(0, now - axis.time);
          const previousValue = axis.sample?.next(Math.max(0, elapsed - 16)).value ?? axis.value;
          axis.sample = spring({ ...(pull ? springs.snappy : springs.smooth),
            keyframes: [axis.value, goal], velocity: (axis.value - previousValue) * 62.5,
            restSpeed: .6, restDelta: .04 });
          axis.goal = goal;
          axis.time = now;
        }
        if (axis.sample) moving = true;
        const limit = index > 1 ? 3 : index === 1 && drift ? 5 : 6;
        const current = clamp(axis.value, limit);
        offset ||= Math.abs(current) >= .01;
        const painted = current.toFixed(2);
        if (axis.painted !== painted) {
          axis.painted = painted;
          changed = true;
        }
      });
      if (changed) {
        const [a, b, pitch, yaw] = axes.map(axis => axis.painted);
        face.style.transform = !offset ? '' : pull
          ? `translate3d(${a}px, ${b}px, 0)`
          : `perspective(800px) translate3d(${a}px, ${b}px, 0) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
      }
      if (axes.length) face.toggleAttribute('data-kinetic', offset);
      face.toggleAttribute('data-motion-moving', moving);
      unsettled ||= moving;
    }
    previous = pointer;
    newPoint = false;
    if (unsettled) frame = requestAnimationFrame(tick);
  };

  const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };
  const reset = () => {
    pointer = previous = undefined;
    measure = true;
    if (reduce.matches || !fine.matches || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const target of targets) {
        target.lit = false;
        target.light.style.removeProperty('--spot-opacity');
        target.face.removeAttribute('data-motion-moving');
        target.face.removeAttribute('data-kinetic');
        target.face.style.removeProperty('transform');
        if (target.drift) target.light.style.removeProperty('transform');
        for (const axis of target.axes) { axis.sample = undefined; axis.painted = undefined; axis.goal = axis.value = 0; }
      }
      return;
    }
    schedule();
  };

  document.addEventListener('pointermove', event => {
    if (!fine.matches || reduce.matches || event.pointerType === 'touch') return;
    pointer = { x: event.clientX, y: event.clientY };
    newPoint = true;
    schedule();
  }, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) reset(); });
  document.addEventListener('toggle', () => { measure = true; newPoint = true; if (pointer) schedule(); }, true);
  document.addEventListener('visibilitychange', reset);
  fine.addEventListener('change', reset);
  reduce.addEventListener('change', reset);
  window.addEventListener('resize', () => { measure = true; newPoint = true; if (pointer) schedule(); }, { passive: true });
  window.addEventListener('scroll', () => { measure = true; newPoint = true; if (pointer) schedule(); }, { passive: true });
}
