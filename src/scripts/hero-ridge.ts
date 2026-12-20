import {
  RIDGE_HEIGHT,
  RIDGE_WAYPOINTS,
  RIDGE_WIDTH,
  ridgeSlope,
  section,
} from '../lib/ridge-math';
import { hasOpenModal } from './modal';
import { useReducedMotion } from './motion-tokens';

type TerrainMode = 'terrain' | 'wireframe' | 'intelligence';

interface PaletteColors {
  focus: string;
  accent: string;
  text: string;
  muted: string;
  canvas: string;
  isLight: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

interface NetNode {
  x: number;
  t: number;
  jitterX: number;
  jitterY: number;
  radius: number;
  phase: number;
}

interface NetEdge {
  a: number;
  b: number;
  strength: number;
}

export function initHeroRidge(stage: HTMLElement): () => void {
  const canvas = stage.querySelector<HTMLCanvasElement>('.ridge-canvas');
  const control = stage.querySelector<HTMLButtonElement>('[data-ridge-control]');
  const readout = stage.querySelector<HTMLElement>('[data-ridge-readout]');
  const status = stage.querySelector<HTMLElement>('[data-ridge-status]');
  const fallback = stage.querySelector<HTMLElement>('.ridge');
  const modeGroup = stage.closest('.terrain-frame')?.querySelector<HTMLElement>('[data-terrain-modes]');
  const modeButtons = Array.from(modeGroup?.querySelectorAll<HTMLButtonElement>('[data-mode]') ?? []);
  const ctx = canvas?.getContext('2d');
  if (!canvas || !control || !ctx) return () => {};

  const reduce = useReducedMotion();
  const forced = matchMedia('(forced-colors: active)');
  const systemLight = matchMedia('(prefers-color-scheme: light)');

  let colors: PaletteColors = {
    focus: '#89BFFF',
    accent: '#C5F86F',
    text: '#F2F3EF',
    muted: '#858C97',
    canvas: '#0A0B0D',
    isLight: false,
  };

  const readPalette = () => {
    const styles = getComputedStyle(document.documentElement);
    const canvasCol = styles.getPropertyValue('--bg-canvas').trim() || '#0A0B0D';
    colors = {
      focus: styles.getPropertyValue('--focus').trim() || '#89BFFF',
      accent: styles.getPropertyValue('--accent').trim() || '#C5F86F',
      text: styles.getPropertyValue('--text-primary').trim() || '#F2F3EF',
      muted: styles.getPropertyValue('--text-muted').trim() || '#858C97',
      canvas: canvasCol,
      isLight: canvasCol.toLowerCase().startsWith('#f'),
    };
  };

  control.hidden = false;
  if (modeGroup) modeGroup.hidden = false;
  readPalette();

  // Build deterministic neural network overlay from mountain ridge coordinates
  const nodes: NetNode[] = [];
  const edges: NetEdge[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let row = 0; row < 5; row++) {
    const t = 0.06 + row * 0.175;
    const cols = row === 0 ? 7 : row === 4 ? 8 : 9;
    for (let col = 0; col < cols; col++) {
      const x = 68 + (col / (cols - 1)) * (RIDGE_WIDTH - 136) + (rand() - 0.5) * 34;
      nodes.push({
        x: clamp(x, 48, RIDGE_WIDTH - 48),
        t: clamp(t + (rand() - 0.5) * 0.06, 0.02, 0.85),
        jitterX: (rand() - 0.5) * 14,
        jitterY: (rand() - 0.5) * 12,
        radius: row <= 1 ? 2.6 + rand() * 1.8 : 2 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
      });
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      const dx = a.x - b.x;
      const dy = (a.t - b.t) * 280;
      const dist = Math.hypot(dx, dy);
      if (dist > 34 && dist < 138 && rand() > 0.42) {
        edges.push({ a: i, b: j, strength: 1 - dist / 145 });
      }
    }
  }

  let cssWidth = 0;
  let cssHeight = 0;
  let dpr = 1;
  let dirtySize = true;
  let inView = true;
  let isMobile = false;

  const resizeCanvas = () => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    isMobile = rect.width < 520;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    cssWidth = rect.width;
    cssHeight = rect.height;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    dirtySize = false;
  };

  // The elevation mesh only depends on the sample count, not the pointer.
  const steps = 180;
  let slices = 0;
  let mesh = new Float32Array();
  const sampleMesh = () => {
    const rows = isMobile ? 38 : 62;
    if (slices === rows) return;
    slices = rows;
    mesh = Float32Array.from({ length: rows * (steps + 1) }, (_, i) =>
      section((i % (steps + 1)) * RIDGE_WIDTH / steps, Math.floor(i / (steps + 1)) / rows));
  };

  // Mode interpolation weights
  let mode: TerrainMode = 'terrain';
  let wWire = 0;
  let wIntel = 0;
  let targetWire = 0;
  let targetIntel = 0;

  const setMode = (next: TerrainMode, announce = false) => {
    mode = next;
    signalUntil = next === 'intelligence' ? performance.now() + 3200 : 0;
    targetWire = next === 'wireframe' ? 1 : 0;
    targetIntel = next === 'intelligence' ? 1 : 0;
    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === next));
    }
    stage.dataset.mode = next;
    if (announce && status) {
      status.textContent = `Visualization switched to ${next} mode.`;
    }
    schedule();
  };

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mode as TerrainMode | undefined;
      if (m) setMode(m, true);
    });
  }

  // Pointer & probe state
  let tiltX = 0;
  let tiltY = 0;
  let goalTiltX = 0;
  let goalTiltY = 0;
  let probeX = 358;
  let probeT = 0.08;
  let goalX = 358;
  let goalT = 0.08;
  let energy = 0;
  let goalEnergy = 0;
  let ripple = 0;
  let rippleX = 358;
  let rippleT = 0.08;
  let waypointIndex = 1;
  let keyboardActive = false;
  let lastReadout = '';
  let lastTime = 0;
  let elapsed = 0;
  let frame = 0;
  let signalUntil = 0;

  const toModelCoords = (clientX: number, clientY: number) => {
    const rect = stage.getBoundingClientRect();
    const px = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const py = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    goalTiltX = (px - 0.5) * 18;
    goalTiltY = (py - 0.5) * 10;
    const sx = clamp(px * RIDGE_WIDTH, 32, RIDGE_WIDTH - 32);
    const sy = py * RIDGE_HEIGHT;
    let bestT = 0.15;
    let bestDiff = Infinity;
    for (let j = 0; j < 26; j++) {
      const t = j / 26;
      const diff = Math.abs(section(sx, t) - sy);
      if (diff < bestDiff) { bestDiff = diff; bestT = t; }
    }
    return { x: sx, t: bestT };
  };

  const setReadout = (visible: boolean, x = probeX, t = probeT) => {
    if (!readout) return;
    if (!visible) {
      if (lastReadout) {
        lastReadout = '';
        readout.textContent = '';
        delete readout.dataset.visible;
      }
      return;
    }
    const slope = ridgeSlope(x, t);
    const sign = slope >= 0 ? '+' : '';
    const next = `${mode.toUpperCase()} · z=${(1 - t).toFixed(2)} · Δ=${sign}${slope.toFixed(2)}`;
    if (next !== lastReadout) {
      lastReadout = next;
      readout.textContent = next;
      readout.dataset.visible = '';
    }
  };

  const project = (x: number, t: number, lift = 0) => {
    const baseY = section(x, t);
    // Gentle pointer tilt
    const depth = (t - 0.35);
    const px = x + tiltX * depth * 0.9;
    const py = baseY + tiltY * depth * 0.7 - lift;
    return { x: px, y: py };
  };

  const draw = (now: number) => {
    frame = 0;
    if (!inView || document.hidden || reduce.matches || forced.matches || hasOpenModal()) {
      return;
    }
    if (dirtySize) resizeCanvas();
    if (!cssWidth || !cssHeight) return;

    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    elapsed += dt;

    const k = 1 - Math.exp(-8 * dt);
    const kp = 1 - Math.exp(-12 * dt);
    wWire += (targetWire - wWire) * k;
    wIntel += (targetIntel - wIntel) * k;
    tiltX += (goalTiltX - tiltX) * k;
    tiltY += (goalTiltY - tiltY) * k;
    probeX += (goalX - probeX) * kp;
    probeT += (goalT - probeT) * kp;
    energy += (goalEnergy - energy) * (1 - Math.exp(-9 * dt));
    if (ripple > 0.002) ripple = Math.max(0, ripple - dt * 0.85);
    else ripple = 0;

    const wTerrain = Math.max(0, 1 - wWire - wIntel);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (fallback && fallback.style.opacity !== '0') fallback.style.opacity = '0';

    const scaleX = cssWidth / RIDGE_WIDTH;
    const scaleY = cssHeight / RIDGE_HEIGHT;
    ctx.setTransform(dpr * scaleX, 0, 0, dpr * scaleY, 0, 0);

    // Survey guides use the same coordinates as the static plate.
    ctx.save();
    ctx.strokeStyle = colors.focus;
    ctx.lineWidth = 1;
    ctx.globalAlpha = (colors.isLight ? 0.12 : 0.15) + wWire * 0.08;
    ctx.beginPath();
    for (let x = 0; x <= RIDGE_WIDTH; x += 60) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, RIDGE_HEIGHT);
    }
    for (let y = 20; y < RIDGE_HEIGHT; y += 60) {
      ctx.moveTo(0, y);
      ctx.lineTo(RIDGE_WIDTH, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = colors.muted;
    ctx.lineWidth = 1.4;
    for (const x of [60, 180, 540, 660]) {
      const y = x === 60 || x === 660 ? 140 : 80;
      ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
    }
    ctx.stroke();
    ctx.restore();

    sampleMesh();
    const contour = ctx.createLinearGradient(0, 0, 720, 0);
    contour.addColorStop(0, colors.focus);
    contour.addColorStop(.41, colors.text);
    contour.addColorStop(.64, colors.focus);
    contour.addColorStop(1, colors.accent);
    const waveRadius = (1 - ripple) * 440;

    // 01 TERRAIN & 02 WIREFRAME contours
    const terrainAlphaBase = Math.max(0.14, wTerrain * 0.92 + wWire * 0.75 + wIntel * 0.22);

    for (let j = 0; j < slices; j++) {
      const t = j / slices;
      const distProbe = Math.abs(t - probeT);
      const probeBoost = energy * Math.exp(-(distProbe * distProbe) / 0.015);

      let waveBoost = 0;
      if (ripple > 0) {
        const ringDist = Math.abs((t - rippleT) * 280);
        const phase = Math.abs(ringDist - waveRadius * 0.55);
        waveBoost = ripple * Math.exp(-(phase * phase) / 2400);
      }

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * RIDGE_WIDTH;
        const dx = x - probeX;
        const pointerLift = probeBoost > .001 ? probeBoost * 9 * Math.exp(-(dx * dx) / 3800) : 0;
        const rLift = waveBoost > .001 ? waveBoost * 6 * Math.sin(
          Math.hypot(x - rippleX, (t - rippleT) * 220) * .055 - (1 - ripple) * 9) : 0;
        const px = x + tiltX * (t - .35) * .9;
        const py = mesh[j * (steps + 1) + i]! + tiltY * (t - .35) * .7 - pointerLift - rLift;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      // Filling an open path closes it implicitly. Keep the two lower
      // corners outside the visible area and never stroke the closing edge.
      const isIndex = j % 12 === 0;
      const highlight = Math.max(probeBoost, waveBoost);
      ctx.strokeStyle = j === 0 || highlight > .42 ? colors.accent : isIndex ? colors.text : contour;
      ctx.lineWidth = (j === 0 ? 2.1 : isIndex || highlight > .3 ? 1.45 : 1.1) * (isMobile ? 1.68 : 1.13);
      const opacity = j === 0 ? 1 : isIndex ? .92 - t * .4 : .85 - t * .48;
      ctx.globalAlpha = clamp(opacity * terrainAlphaBase + highlight * .55, .04, 1);
      ctx.stroke();
      if (wTerrain > .08) {
        ctx.lineTo(RIDGE_WIDTH + 20, RIDGE_HEIGHT + 10);
        ctx.lineTo(-20, RIDGE_HEIGHT + 10);
        ctx.globalAlpha = wTerrain * .9;
        ctx.fillStyle = colors.canvas;
        ctx.fill();
      }
    }

    // 02 WIREFRAME longitudinal ribs
    if (wWire > 0.04) {
      ctx.save();
      const cols = isMobile ? 16 : 24;
      for (let c = 0; c <= cols; c++) {
        const x = (c / cols) * RIDGE_WIDTH;
        const isMajor = c % 4 === 0;
        ctx.beginPath();
        for (let j = 0; j <= 24; j++) {
          const t = j / 24;
          const dx = x - probeX;
          const dT = Math.abs(t - probeT);
          const lift = energy * Math.exp(-(dx * dx) / 3800) * Math.exp(-(dT * dT) / 0.04) * 9;
          const p = project(x, t, lift);
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = isMajor ? colors.accent : colors.focus;
        ctx.lineWidth = isMajor ? 1.05 : 0.65;
        ctx.globalAlpha = wWire * (isMajor ? 0.58 : 0.32);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 03 INTELLIGENCE neural graph morph
    if (wIntel > 0.03) {
      ctx.save();
      const nodeCoords = nodes.map(n => {
        const driftX = Math.sin(elapsed * 0.55 + n.phase) * 3.5;
        const driftY = Math.cos(elapsed * 0.45 + n.phase) * 3.5;
        const p = project(n.x + n.jitterX * wIntel + driftX, n.t, n.jitterY * wIntel + driftY);
        const dist = Math.hypot(p.x - probeX, p.y - section(probeX, probeT));
        const active = energy * Math.exp(-(dist * dist) / 11000);
        return { x: p.x, y: p.y, r: n.radius, phase: n.phase, active };
      });

      // Connections
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i]!;
        const a = nodeCoords[e.a]!;
        const b = nodeCoords[e.b]!;
        const hot = Math.max(a.active, b.active);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = hot > 0.35 ? colors.accent : colors.focus;
        ctx.lineWidth = 0.75 + hot * 1.1;
        ctx.globalAlpha = wIntel * (0.18 + e.strength * 0.34 + hot * 0.45);
        ctx.stroke();

        // Flowing signal pulse along selected edges
        if (i % 4 === 0) {
          const u = (elapsed * (0.28 + (i % 5) * 0.05) + i * 0.17) % 1;
          const sx = a.x + (b.x - a.x) * u;
          const sy = a.y + (b.y - a.y) * u;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8 + hot * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = colors.accent;
          ctx.globalAlpha = wIntel * (0.55 + hot * 0.4);
          ctx.fill();
        }
      }

      // Nodes
      for (const n of nodeCoords) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + n.active * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = n.active > 0.3 ? colors.accent : colors.canvas;
        ctx.strokeStyle = n.active > 0.3 ? colors.accent : colors.focus;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = wIntel * (0.8 + n.active * 0.2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Main peak marker dot (connects Terrain & Intelligence identity)
    const crest = project(358, 0);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = colors.canvas;
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(crest.x, crest.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pointer probe crosshair
    if (energy > 0.05) {
      const pPos = project(probeX, probeT);
      ctx.save();
      ctx.globalAlpha = 0.45 * energy;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(pPos.x, Math.max(16, pPos.y - 46));
      ctx.lineTo(pPos.x, Math.min(RIDGE_HEIGHT - 16, pPos.y + 46));
      ctx.moveTo(Math.max(16, pPos.x - 42), pPos.y);
      ctx.lineTo(Math.min(RIDGE_WIDTH - 16, pPos.x + 42), pPos.y);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = energy;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(pPos.x, pPos.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    setReadout(energy > 0.14 || keyboardActive, keyboardActive ? goalX : probeX, keyboardActive ? goalT : probeT);
    const moving = Math.abs(targetWire - wWire) + Math.abs(targetIntel - wIntel)
      + Math.abs(energy - goalEnergy) + Math.abs(goalT - probeT)
      + (Math.abs(goalTiltX - tiltX) + Math.abs(goalTiltY - tiltY) + Math.abs(goalX - probeX)) / 50;
    if (moving > .002 || ripple > 0 || now < signalUntil) schedule();
    else lastTime = 0;
  };

  const schedule = () => {
    if (!frame && inView && !document.hidden && !reduce.matches && !forced.matches && !hasOpenModal()) {
      frame = requestAnimationFrame(draw);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (reduce.matches || forced.matches || hasOpenModal()) return;
    if (event.pointerType === 'touch' && event.buttons === 0) return;
    keyboardActive = false;
    const hit = toModelCoords(event.clientX, event.clientY);
    goalX = hit.x;
    goalT = hit.t;
    goalEnergy = 1;
    schedule();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (reduce.matches || forced.matches || hasOpenModal()) return;
    keyboardActive = false;
    const hit = toModelCoords(event.clientX, event.clientY);
    goalX = probeX = hit.x;
    goalT = probeT = hit.t;
    goalEnergy = 1;
    rippleX = hit.x;
    rippleT = hit.t;
    ripple = 1;
    if (event.pointerType === 'touch') {
      energy = 1;
      setReadout(true);
    }
    schedule();
  };

  const onPointerLeave = () => {
    goalTiltX = 0;
    goalTiltY = 0;
    if (!keyboardActive) goalEnergy = 0;
    schedule();
  };

  const selectWaypoint = (index: number, announce = true) => {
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
      status.textContent = `${wp.name}, slope ${sign}${slope.toFixed(2)}`;
    }
    schedule();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); selectWaypoint(waypointIndex + 1); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); selectWaypoint(waypointIndex - 1); }
    else if (event.key === 'Escape') { keyboardActive = false; goalEnergy = 0; schedule(); }
  };

  const onClick = (event: MouseEvent) => {
    if (event.detail !== 0) return;
    if (!keyboardActive) selectWaypoint(waypointIndex, false);
    rippleX = goalX;
    rippleT = goalT;
    ripple = 1;
    schedule();
  };

  const onVisibility = () => {
    control.hidden = reduce.matches || forced.matches;
    if (modeGroup) modeGroup.hidden = control.hidden;
    if (document.hidden || control.hidden || hasOpenModal()) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      if ((reduce.matches || forced.matches) && fallback) fallback.style.opacity = '1';
    } else {
      schedule();
    }
  };

  const onThemeChange = () => { readPalette(); schedule(); };

  const viewObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (!inView) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
        else schedule();
      })
    : null;
  viewObserver?.observe(stage);

  const resizeObserver = 'ResizeObserver' in window
    ? new ResizeObserver(() => { dirtySize = true; schedule(); })
    : null;
  resizeObserver?.observe(stage);

  const themeObserver = new MutationObserver(onThemeChange);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  control.addEventListener('pointermove', onPointerMove, { passive: true });
  control.addEventListener('pointerdown', onPointerDown, { passive: true });
  control.addEventListener('pointerleave', onPointerLeave, { passive: true });
  control.addEventListener('keydown', onKeyDown);
  control.addEventListener('click', onClick);
  control.addEventListener('focus', () => { if (control.matches(':focus-visible')) selectWaypoint(waypointIndex, false); });
  control.addEventListener('blur', () => { keyboardActive = false; goalEnergy = 0; schedule(); });
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('notebook:modal', onVisibility);
  reduce.addEventListener('change', onVisibility);
  forced.addEventListener('change', onVisibility);
  systemLight.addEventListener('change', onThemeChange);

  resizeCanvas();
  schedule();

  const destroy = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    viewObserver?.disconnect();
    resizeObserver?.disconnect();
    themeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('notebook:modal', onVisibility);
    reduce.removeEventListener('change', onVisibility);
    forced.removeEventListener('change', onVisibility);
    systemLight.removeEventListener('change', onThemeChange);
  };
  window.addEventListener('pagehide', event => { if (!event.persisted) destroy(); });
  return destroy;
}
