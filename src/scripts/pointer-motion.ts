import { spring } from 'motion-dom';
import { springs, usePointerFine, useReducedMotion } from './motion-tokens';
import { hasOpenModal } from './modal';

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
  dirty: boolean;
  inView: boolean;
  lit: boolean;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const clampSym = (value: number, limit: number) => clamp(value, -limit, limit);

export function enablePointerMotion() {
  const fine = usePointerFine();
  const reduce = useReducedMotion();

  const targets: Target[] = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic], [data-spotlight]')).map(anchor => {
    const pull = anchor.hasAttribute('data-magnetic');
    const drift = anchor.dataset.spotlight === 'preview';
    const face = anchor.querySelector<HTMLElement>('.magnetic-face') ?? anchor;
    const light = drift ? anchor.querySelector<HTMLElement>('.edge-light') ?? anchor : anchor;
    const axisCount = pull ? 2 : drift ? 4 : 0;
    return {
      anchor,
      face,
      light,
      pull,
      drift,
      axes: Array.from({ length: axisCount }, () => ({ value: 0, goal: 0, time: 0 })),
      dirty: true,
      inView: anchor.matches('dialog'),
      lit: false,
    };
  });

  // Signature Moment: Lab Attention Optical Lens
  const attentionFigure = document.querySelector<HTMLElement>('[data-attention]');
  const attentionGrid = attentionFigure?.querySelector<HTMLElement>('.attention-grid') ?? null;
  const lensEl = attentionFigure?.querySelector<HTMLElement>('[data-liquid-lens]') ?? null;
  const picker = attentionFigure?.querySelector<HTMLSelectElement>('[data-pick-token]');
  const inspect = (index: number) => attentionFigure?.dispatchEvent(new CustomEvent('inspect-token', { detail: index }));
  let savedIndex = 0;
  const tokenNodes = Array.from(attentionFigure?.querySelectorAll<SVGGElement>('[data-token-x]') ?? []).map(node => ({
    x: Number(node.dataset.tokenX ?? 0),
    label: node.dataset.tokenLabel ?? '',
  })).filter(t => t.label);

  if (!targets.length && !lensEl) return;

  let frame = 0;
  let pointer: { x: number; y: number } | undefined;
  let previous: { x: number; y: number } | undefined;
  let newPoint = false;

  let lensRect: DOMRect | undefined;
  let lensHalf = 52;
  let lensDirty = true;
  let lensInView = false;
  let lensActive = false;
  let lensScale = 0.86;
  const lensAxes: [Axis, Axis] = [
    { value: 0, goal: 0, time: 0 },
    { value: 0, goal: 0, time: 0 },
  ];
  let lastToken = '';

  const viewObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === attentionGrid) {
            lensInView = entry.isIntersecting;
            if (!lensInView && lensActive && lensEl) {
              lensActive = false;
              delete lensEl.dataset.active;
              lensEl.removeAttribute('data-motion-moving');
              inspect(savedIndex);
              lastToken = '';
            }
            continue;
          }
          for (const target of targets) {
            if ((target.anchor.closest('[data-motion-row]') ?? target.anchor) === entry.target) {
              target.inView = entry.isIntersecting;
              if (!target.inView) target.dirty = true;
            }
          }
        }
      }, { rootMargin: '80px 0px' })
    : null;

  for (const t of targets) {
    if (!t.anchor.matches('dialog')) {
      viewObserver?.observe(t.anchor.closest<HTMLElement>('[data-motion-row]') ?? t.anchor);
    }
  }

  let resizeObserver: ResizeObserver | undefined;
  if (attentionGrid) {
    viewObserver?.observe(attentionGrid);
    attentionGrid.addEventListener('pointerenter', () => {
      lensDirty = true;
    }, { passive: true });
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => {
        lensDirty = true;
      });
      resizeObserver.observe(attentionGrid);
    }
  }

  const stepAxis = (
    axis: Axis,
    goal: number,
    now: number,
    physics: (typeof springs)[keyof typeof springs],
    restDelta = 0.04,
  ) => {
    if (axis.sample) {
      const result = axis.sample.next(now - axis.time);
      axis.value = result.value;
      if (result.done) axis.sample = undefined;
    }
    if (Math.abs(goal - axis.goal) > 0.08) {
      const elapsed = Math.max(0, now - axis.time);
      const prev = axis.sample?.next(Math.max(0, elapsed - 16)).value ?? axis.value;
      axis.sample = spring({
        ...physics,
        keyframes: [axis.value, goal],
        velocity: (axis.value - prev) * 62.5,
        restSpeed: 0.5,
        restDelta,
      });
      axis.goal = goal;
      axis.time = now;
    }
    return Boolean(axis.sample);
  };

  const tick = (now: number) => {
    frame = 0;
    if (document.hidden || reduce.matches || !fine.matches || hasOpenModal()) return;

    const dx = pointer && previous ? clampSym(pointer.x - previous.x, 40) : 0;
    const dy = pointer && previous ? clampSym(pointer.y - previous.y, 40) : 0;

    // Phase 1: Batched DOM reads before any style mutations.
    if (pointer) {
      for (const target of targets) {
        if (!target.inView || !target.dirty) continue;
        target.rect = (target.anchor.closest<HTMLElement>('[data-motion-row]') ?? target.anchor).getBoundingClientRect();
        if (target.drift) target.edgeWidth = target.anchor.clientWidth;
        target.dirty = false;
      }
      if (attentionFigure && attentionGrid && lensEl && lensInView && lensDirty) {
        lensRect = attentionGrid.getBoundingClientRect();
        lensHalf = (lensEl.offsetWidth || 104) / 2;
        lensDirty = false;
      }
    }

    // Phase 2: Batched spring updates and DOM writes.
    let unsettled = false;

    for (const target of targets) {
      if (!target.inView) continue;

      const { rect, anchor, face, light, pull, drift, axes } = target;
      const x = rect && pointer ? pointer.x - rect.left : Infinity;
      const y = rect && pointer ? pointer.y - rect.top : Infinity;
      const eligible = Boolean(rect && pointer && rect.width && rect.height && !anchor.matches('dialog:not([open])'));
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
          const center = (x / rect.width) * (target.edgeWidth ?? 0);
          light.style.transform = `translate3d(${Math.round(center - 84)}px, 0, 0)`;
        } else {
          light.style.setProperty('--mx', `${clamp((x / rect.width) * 100, 0, 100).toFixed(1)}%`);
          light.style.setProperty('--my', `${clamp((y / rect.height) * 100, 0, 100).toFixed(1)}%`);
        }
      }

      let moving = false;
      let offset = false;
      let changed = false;
      const goals = pull
        ? [clampSym(rx * 0.09 * proximity, 6), clampSym(ry * 0.09 * proximity, 6)]
        : drift && inside
          ? [clampSym(rx * 0.012, 6), clampSym(ry * 0.02, 5), clampSym(-dy * 0.075, 3), clampSym(dx * 0.075, 3)]
          : [];

      axes.forEach((axis, index) => {
        if (stepAxis(axis, goals[index] ?? 0, now, pull ? springs.snappy : springs.smooth)) moving = true;
        const limit = index > 1 ? 3 : index === 1 && drift ? 5 : 6;
        const current = clampSym(axis.value, limit);
        offset ||= Math.abs(current) >= 0.01;
        const painted = current.toFixed(2);
        if (axis.painted !== painted) {
          axis.painted = painted;
          changed = true;
        }
      });

      if (changed) {
        const [a, b, pitch, yaw] = axes.map(axis => axis.painted);
        face.style.transform = !offset
          ? ''
          : pull
            ? `translate3d(${a}px, ${b}px, 0)`
            : `perspective(800px) translate3d(${a}px, ${b}px, 0) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
      }
      if (axes.length) face.toggleAttribute('data-kinetic', offset);
      face.toggleAttribute('data-motion-moving', moving);
      unsettled ||= moving;
    }

    if (attentionFigure && attentionGrid && lensEl && lensInView && lensRect && pointer && lensRect.width && lensRect.height) {
      const px = pointer.x - lensRect.left;
      const py = pointer.y - lensRect.top;
      const insideLens = px >= 0 && px <= lensRect.width && py >= 0 && py <= lensRect.height;

      if (insideLens !== lensActive) {
        lensActive = insideLens;
        if (insideLens) {
          savedIndex = picker?.selectedIndex ?? 0;
          lensEl.dataset.active = 'true';
          lensScale = 1;
          const margin = Math.min(12, Math.max(0, lensRect.width / 2 - lensHalf));
          const lxInit = clamp(px, lensHalf + margin, lensRect.width - lensHalf - margin) - lensHalf;
          const lyInit = clamp(py, lensHalf + margin, lensRect.height - lensHalf - margin) - lensHalf;
          if (!lensAxes[0].sample && !lensAxes[1].sample) {
            lensAxes[0].value = lensAxes[0].goal = lxInit;
            lensAxes[1].value = lensAxes[1].goal = lyInit;
            lensEl.style.transform = `translate3d(${lxInit.toFixed(1)}px, ${lyInit.toFixed(1)}px, 0) scale(1)`;
          }
        } else {
          delete lensEl.dataset.active;
          lensEl.removeAttribute('data-motion-moving');
          lensScale = 0.86;
          if (lastToken) {
            inspect(savedIndex);
            lastToken = '';
          }
        }
      }

      if (insideLens) {
        const margin = Math.min(12, Math.max(0, lensRect.width / 2 - lensHalf));
        const goalX = clamp(px, lensHalf + margin, lensRect.width - lensHalf - margin) - lensHalf;
        const goalY = clamp(py, lensHalf + margin, lensRect.height - lensHalf - margin) - lensHalf;
        const m0 = stepAxis(lensAxes[0], goalX, now, springs.lens, 0.05);
        const m1 = stepAxis(lensAxes[1], goalY, now, springs.lens, 0.05);
        const movingLens = m0 || m1;
        lensEl.toggleAttribute('data-motion-moving', movingLens);
        lensEl.style.transform = `translate3d(${lensAxes[0].value.toFixed(1)}px, ${lensAxes[1].value.toFixed(1)}px, 0) scale(${lensScale})`;

        if (newPoint) {
          lensEl.style.setProperty('--lx', `${clamp(32 - dx * 0.45, 14, 50).toFixed(1)}%`);
          lensEl.style.setProperty('--ly', `${clamp(28 - dy * 0.45, 10, 46).toFixed(1)}%`);

          if (tokenNodes.length) {
            const svgX = (px / lensRect.width) * 330;
            let nearest = tokenNodes[0]!;
            let bestDist = Math.abs(svgX - nearest.x);
            for (const node of tokenNodes) {
              const dist = Math.abs(svgX - node.x);
              if (dist < bestDist) {
                bestDist = dist;
                nearest = node;
              }
            }
            if (nearest.label !== lastToken) {
              lastToken = nearest.label;
              inspect(tokenNodes.indexOf(nearest));
            }
          }
        }
        unsettled ||= movingLens;
      }
    }

    previous = pointer;
    newPoint = false;
    if (unsettled) frame = requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (!frame && !document.hidden && !hasOpenModal()) frame = requestAnimationFrame(tick);
  };

  const reset = () => {
    pointer = previous = undefined;
    if (lensActive && lensEl) {
      lensActive = false;
      delete lensEl.dataset.active;
      lensEl.removeAttribute('data-motion-moving');
      inspect(savedIndex);
      lastToken = '';
    }
    for (const target of targets) target.dirty = true;
    lensDirty = true;
    if (reduce.matches || !fine.matches || document.hidden || hasOpenModal()) {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const target of targets) {
        target.lit = false;
        target.light.style.removeProperty('--spot-opacity');
        target.face.removeAttribute('data-motion-moving');
        target.face.removeAttribute('data-kinetic');
        target.face.style.removeProperty('transform');
        if (target.drift) target.light.style.removeProperty('transform');
        for (const axis of target.axes) {
          axis.sample = undefined;
          axis.painted = undefined;
          axis.goal = axis.value = 0;
        }
      }
      if (lensEl) {
        lensActive = false;
        delete lensEl.dataset.active;
        lensEl.removeAttribute('data-motion-moving');
        lensEl.style.removeProperty('transform');
      }
      return;
    }
    schedule();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (hasOpenModal() || !fine.matches || reduce.matches || event.pointerType === 'touch') return;
    pointer = { x: event.clientX, y: event.clientY };
    newPoint = true;
    schedule();
  };

  const onPointerOut = (event: PointerEvent) => {
    if (!event.relatedTarget) reset();
  };

  const onModalChange = (event: Event) => {
    const open = (event as CustomEvent<{ open: boolean }>).detail?.open ?? hasOpenModal();
    if (open) {
      reset();
      return;
    }
    for (const t of targets) t.dirty = true;
    lensDirty = true;
  };

  const markDirty = () => {
    for (const t of targets) t.dirty = true;
    lensDirty = true;
  };

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerout', onPointerOut);
  document.addEventListener('notebook:modal', onModalChange);
  document.addEventListener('visibilitychange', reset);
  fine.addEventListener('change', reset);
  reduce.addEventListener('change', reset);
  window.addEventListener('resize', markDirty, { passive: true });
  window.addEventListener('scroll', markDirty, { passive: true });

  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    cancelAnimationFrame(frame);
    frame = 0;
    viewObserver?.disconnect();
    resizeObserver?.disconnect();
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerout', onPointerOut);
    document.removeEventListener('notebook:modal', onModalChange);
    document.removeEventListener('visibilitychange', reset);
    fine.removeEventListener('change', reset);
    reduce.removeEventListener('change', reset);
    window.removeEventListener('resize', markDirty);
    window.removeEventListener('scroll', markDirty);
  });
}
