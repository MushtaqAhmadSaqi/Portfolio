import {
  RIDGE_HEIGHT,
  RIDGE_WAYPOINTS,
  RIDGE_WIDTH,
  ridgeSlope,
  section,
} from '../lib/ridge-math';
import { hasOpenModal } from './modal';
import { useReducedMotion } from './motion-tokens';

interface PaletteColors {
  focus: string;
  accent: string;
  text: string;
  canvas: string;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function initHeroRidge(stage: HTMLElement): () => void {
  const canvas = stage.querySelector<HTMLCanvasElement>('.ridge-canvas');
  const control = stage.querySelector<HTMLButtonElement>('[data-ridge-control]');
  const readout = stage.querySelector<HTMLElement>('[data-ridge-readout]');
  const status = stage.querySelector<HTMLElement>('[data-ridge-status]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !control || !ctx) return () => {};

  const reduce = useReducedMotion();
  const forced = matchMedia('(forced-colors: active)');
  const systemLight = matchMedia('(prefers-color-scheme: light)');

  let colors: PaletteColors = {
    focus: '#99dcdd',
    accent: '#f6ae77',
    text: '#f5f3eb',
    canvas: '#101619',
  };

  const readPalette = () => {
    const styles = getComputedStyle(document.documentElement);
    colors = {
      focus: styles.getPropertyValue('--focus').trim() || '#99dcdd',
      accent: styles.getPropertyValue('--accent').trim() || '#f6ae77',
      text: styles.getPropertyValue('--text-primary').trim() || '#f5f3eb',
      canvas: styles.getPropertyValue('--bg-canvas').trim() || '#101619',
    };
  };
  control.hidden = false;
  readPalette();

  let cssWidth = 0;
  let cssHeight = 0;
  let dpr = 1;
  let dirtySize = true;
  let inView = true;

  const resizeCanvas = () => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const isMobile = rect.width < 520;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    cssWidth = rect.width;
    cssHeight = rect.height;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    dirtySize = false;
  };

  const getProjection = () => {
    const scaleX = cssWidth / RIDGE_WIDTH;
    const naturalH = RIDGE_WIDTH * scaleX * (RIDGE_HEIGHT / RIDGE_WIDTH);
    if (cssHeight < naturalH - 1) {
      // Matches CSS background-size: 100% auto; background-position: center 20%
      const offsetY = (cssHeight - naturalH) * 0.2;
      return { scaleX, scaleY: scaleX, offsetY };
    }
    return { scaleX, scaleY: cssHeight / RIDGE_HEIGHT, offsetY: 0 };
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 360, t: 0.25 };
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { scaleX, scaleY, offsetY } = getProjection();
    const sx = clamp(px / scaleX, 36, RIDGE_WIDTH - 36);
    const sy = (py - offsetY) / scaleY;
    let bestT = 0.2;
    let bestDiff = Infinity;
    for (let j = 0; j < 28; j++) {
      const t = j / 28;
      const diff = Math.abs(section(sx, t) - sy);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestT = t;
      }
    }
    return { x: sx, t: bestT };
  };

  // Interactive probe + damped ripple state
  let probeX = 344;
  let probeT = 0.08;
  let goalX = 344;
  let goalT = 0.08;
  let energy = 0;
  let goalEnergy = 0;
  let ripple = 0;
  let rippleX = 344;
  let rippleT = 0.08;
  let waypointIndex = 1;
  let keyboardActive = false;
  let lastReadout = '';
  let pendingPoint: {x: number; y: number} | undefined;
  let frame = 0;
  let lastTime = 0;

  const setReadout = (visible: boolean, x = probeX, t = probeT) => {
    if (!readout) return;
    if (!visible) {
      if (lastReadout !== '') {
        lastReadout = '';
        readout.textContent = '';
        delete readout.dataset.visible;
      }
      return;
    }
    const slope = ridgeSlope(x, t);
    const sign = slope >= 0 ? '+' : '';
    const next = `slice ${t.toFixed(2)} · slope ${sign}${slope.toFixed(2)}`;
    if (next !== lastReadout) {
      lastReadout = next;
      readout.textContent = next;
      readout.dataset.visible = '';
    }
  };

  const draw = (now: number) => {
    frame = 0;
    if (!inView || document.hidden || reduce.matches || forced.matches || hasOpenModal()) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    if (dirtySize) resizeCanvas();
    if (!cssWidth || !cssHeight) return;

    if (pendingPoint) {
      const hit = toSvgCoords(pendingPoint.x, pendingPoint.y);
      goalX = hit.x;
      goalT = hit.t;
      pendingPoint = undefined;
    }

    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    // Smooth critically-damped follow
    const follow = 1 - Math.exp(-14 * dt);
    probeX += (goalX - probeX) * follow;
    probeT += (goalT - probeT) * follow;
    energy += (goalEnergy - energy) * (1 - Math.exp(-10 * dt));

    if (ripple > 0.002) {
      ripple = Math.max(0, ripple - dt * 0.95);
    } else {
      ripple = 0;
    }

    const active =
      Math.abs(goalEnergy - energy) > 0.01 ||
      ripple > 0.002 ||
      Math.abs(goalX - probeX) > 0.25 ||
      Math.abs(goalT - probeT) > 0.003;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!active && goalEnergy === 0) {
      setReadout(false);
      lastTime = 0;
      return;
    }

    const { scaleX, scaleY, offsetY } = getProjection();
    ctx.setTransform(dpr * scaleX, 0, 0, dpr * scaleY, 0, dpr * offsetY);

    const activeY = section(probeX, probeT);

    // Subtle elevation wash beneath probe
    if (energy > 0.02) {
      const grad = ctx.createRadialGradient(probeX, activeY, 4, probeX, activeY, 130);
      grad.addColorStop(0, colors.accent);
      grad.addColorStop(1, 'transparent');
      ctx.save();
      ctx.globalAlpha = 0.12 * energy;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(probeX, activeY, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Reactive contour slices near probe or wavefront
    const waveRadius = (1 - ripple) * 440;
    const slices = 36;
    const steps = 72;

    for (let j = 0; j < slices; j++) {
      const t = j / slices;
      const distT = Math.abs(t - probeT);
      const localBoost = energy * Math.exp(-(distT * distT) / 0.018);

      let waveBoost = 0;
      if (ripple > 0) {
        const ringDist = Math.abs((t - rippleT) * 280);
        const phase = Math.abs(ringDist - waveRadius * 0.55);
        waveBoost = ripple * Math.exp(-(phase * phase) / 2600);
      }

      const intensity = Math.min(1, localBoost * 0.85 + waveBoost * 0.9);
      if (intensity < 0.03) continue;

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * RIDGE_WIDTH;
        const dx = x - probeX;
        const lift = localBoost * 6.5 * Math.exp(-(dx * dx) / 3600);
        const rippleDx = x - rippleX;
        const rippleLift =
          ripple > 0
            ? waveBoost * 5.5 * Math.sin(Math.hypot(rippleDx, (t - rippleT) * 240) * 0.055 - (1 - ripple) * 9)
            : 0;
        const y = section(x, t) - lift - rippleLift;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = intensity > 0.45 ? colors.accent : colors.focus;
      ctx.lineWidth = 1.15 + intensity * 1.1;
      ctx.globalAlpha = intensity * 0.82;
      ctx.stroke();
    }

    // Drafting hairline & glowing elevation dot
    if (energy > 0.04) {
      ctx.save();
      ctx.globalAlpha = 0.35 * energy;
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(probeX, Math.max(24, activeY - 52));
      ctx.lineTo(probeX, Math.min(RIDGE_HEIGHT - 24, activeY + 52));
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = energy;
      ctx.fillStyle = colors.canvas;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(probeX, activeY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    setReadout(energy > 0.12 || keyboardActive, keyboardActive ? goalX : probeX, keyboardActive ? goalT : probeT);
    if (active) {
      frame = requestAnimationFrame(draw);
    } else {
      lastTime = 0;
    }
  };

  const schedule = () => {
    if (!frame && inView && !document.hidden && !reduce.matches && !forced.matches && !hasOpenModal()) {
      frame = requestAnimationFrame(draw);
    }
  };

  const triggerPulse = (x: number, t: number) => {
    rippleX = x;
    rippleT = t;
    ripple = 1;
    schedule();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (reduce.matches || forced.matches || hasOpenModal()) return;
    if (event.pointerType === 'touch' && event.buttons === 0) return;
    keyboardActive = false;
    pendingPoint = { x: event.clientX, y: event.clientY };
    goalEnergy = 1;
    schedule();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (reduce.matches || forced.matches || hasOpenModal()) return;
    keyboardActive = false;
    pendingPoint = undefined;
    if (dirtySize) resizeCanvas();
    const coords = toSvgCoords(event.clientX, event.clientY);
    goalX = probeX = coords.x;
    goalT = probeT = coords.t;
    goalEnergy = 1;
    triggerPulse(coords.x, coords.t);
  };

  const onPointerLeave = () => {
    if (!keyboardActive) {
      goalEnergy = 0;
      schedule();
    }
  };

  const selectWaypoint = (index: number, announce = true) => {
    pendingPoint = undefined;
    waypointIndex = (index + RIDGE_WAYPOINTS.length) % RIDGE_WAYPOINTS.length;
    const wp = RIDGE_WAYPOINTS[waypointIndex]!;
    keyboardActive = true;
    goalX = wp.x;
    goalT = wp.t;
    goalEnergy = 1;
    setReadout(true, wp.x, wp.t);
    if (announce && status) {
      const slope = ridgeSlope(wp.x, wp.t);
      const sign = slope >= 0 ? '+' : '';
      status.textContent = `${wp.name}, slice ${wp.t.toFixed(2)}, slope ${sign}${slope.toFixed(2)}`;
    }
    schedule();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (reduce.matches || forced.matches) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectWaypoint(waypointIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectWaypoint(waypointIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectWaypoint(1);
    } else if (event.key === 'Escape') {
      keyboardActive = false;
      goalEnergy = 0;
      schedule();
    }
  };

  const onButtonClick = (event: MouseEvent) => {
    // Mouse clicks are handled by pointerdown; detail === 0 covers keyboard Enter/Space activation.
    if (event.detail !== 0) return;
    if (!keyboardActive) selectWaypoint(waypointIndex, false);
    triggerPulse(goalX, goalT);
  };

  const onFocus = () => {
    if (!keyboardActive && goalEnergy === 0) {
      selectWaypoint(waypointIndex, false);
    }
  };

  const onBlur = () => {
    keyboardActive = false;
    goalEnergy = 0;
    schedule();
  };

  const onVisibilityOrPause = () => {
    control.hidden = reduce.matches || forced.matches;
    if (document.hidden || control.hidden || hasOpenModal()) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      if (reduce.matches || forced.matches) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setReadout(false);
      }
    } else if (energy || goalEnergy || ripple) schedule();
  };

  const onThemeChange = () => {
    readPalette();
    if (goalEnergy > 0 || ripple > 0) schedule();
  };

  const viewObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (!inView) {
          cancelAnimationFrame(frame);
          frame = 0;
          lastTime = 0;
        } else if (energy || goalEnergy || ripple) schedule();
      })
    : null;
  viewObserver?.observe(stage);

  const resizeObserver = 'ResizeObserver' in window
    ? new ResizeObserver(() => {
        dirtySize = true;
        if (energy || goalEnergy || ripple) schedule();
      })
    : null;
  resizeObserver?.observe(stage);

  const themeObserver = new MutationObserver(onThemeChange);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  control.addEventListener('pointermove', onPointerMove, { passive: true });
  control.addEventListener('pointerdown', onPointerDown, { passive: true });
  control.addEventListener('pointerleave', onPointerLeave, { passive: true });
  control.addEventListener('keydown', onKeyDown);
  control.addEventListener('click', onButtonClick);
  control.addEventListener('focus', onFocus);
  control.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibilityOrPause);
  document.addEventListener('notebook:modal', onVisibilityOrPause);
  reduce.addEventListener('change', onVisibilityOrPause);
  forced.addEventListener('change', onVisibilityOrPause);
  systemLight.addEventListener('change', onThemeChange);

  const destroy = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    viewObserver?.disconnect();
    resizeObserver?.disconnect();
    themeObserver.disconnect();
    control.removeEventListener('pointermove', onPointerMove);
    control.removeEventListener('pointerdown', onPointerDown);
    control.removeEventListener('pointerleave', onPointerLeave);
    control.removeEventListener('keydown', onKeyDown);
    control.removeEventListener('click', onButtonClick);
    control.removeEventListener('focus', onFocus);
    control.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisibilityOrPause);
    document.removeEventListener('notebook:modal', onVisibilityOrPause);
    reduce.removeEventListener('change', onVisibilityOrPause);
    forced.removeEventListener('change', onVisibilityOrPause);
    systemLight.removeEventListener('change', onThemeChange);
  };

  window.addEventListener('pagehide', event => {
    if (!event.persisted) destroy();
  });
  return destroy;
}
