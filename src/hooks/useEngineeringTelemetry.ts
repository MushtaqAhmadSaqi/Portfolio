import { useEffect, useState } from 'react';
import type { BrowserCapabilities, TelemetryMetrics } from '../types';
import { detectOnDeviceAI } from '../utils/onDeviceAI';

function detectCapabilities(): BrowserCapabilities {
  if (typeof window === 'undefined') {
    return {
      webgl2: false,
      viewTransitions: false,
      anchorPositioning: false,
      scrollDriven: false,
      popoverApi: false,
      webMcp: false,
      onDeviceAi: false,
    };
  }

  let webgl2 = false;
  try {
    const canvas = document.createElement('canvas');
    webgl2 = Boolean(canvas.getContext('webgl2'));
  } catch {
    webgl2 = false;
  }

  return {
    webgl2,
    viewTransitions: 'startViewTransition' in document,
    anchorPositioning:
      typeof CSS !== 'undefined' && CSS.supports('anchor-name', '--a'),
    scrollDriven:
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'view()'),
    popoverApi:
      typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype,
    webMcp: 'modelContext' in navigator,
    onDeviceAi: detectOnDeviceAI(),
  };
}

export function useEngineeringTelemetry() {
  const [capabilities] = useState<BrowserCapabilities>(() => detectCapabilities());
  const [metrics, setMetrics] = useState<TelemetryMetrics>(() => ({
    fps: 60,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1440,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 900,
    lcpMs: null,
    cls: 0,
    inpMs: null,
  }));

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      frameCount += 1;
      const elapsed = now - lastTime;
      if (elapsed >= 750) {
        const fps = Math.min(144, Math.round((frameCount * 1000) / elapsed));
        frameCount = 0;
        lastTime = now;
        setMetrics((prev) => (prev.fps === fps ? prev : { ...prev, fps }));
      }
      rafId = requestAnimationFrame(tick);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      setMetrics((prev) => ({
        ...prev,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      }));
    };
    window.addEventListener('resize', onResize, { passive: true });

    const observers: PerformanceObserver[] = [];

    if (typeof PerformanceObserver !== 'undefined') {
      try {
        const lcpObs = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            setMetrics((prev) => ({ ...prev, lcpMs: Math.round(last.startTime) }));
          }
        });
        lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
        observers.push(lcpObs);
      } catch {
        // Unsupported entry type
      }

      try {
        let clsAccum = 0;
        const clsObs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { hadRecentInput?: boolean; value?: number }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === 'number') {
              clsAccum += entry.value;
            }
          }
          setMetrics((prev) => ({ ...prev, cls: Number(clsAccum.toFixed(3)) }));
        });
        clsObs.observe({ type: 'layout-shift', buffered: true });
        observers.push(clsObs);
      } catch {
        // Unsupported entry type
      }

      try {
        let maxInp = 0;
        const inpObs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { duration?: number }
          >) {
            if (typeof entry.duration === 'number' && entry.duration > maxInp) {
              maxInp = entry.duration;
            }
          }
          if (maxInp > 0) {
            setMetrics((prev) => ({ ...prev, inpMs: Math.round(maxInp) }));
          }
        });
        inpObs.observe({ type: 'event', buffered: true });
        observers.push(inpObs);
      } catch {
        // Unsupported entry type
      }
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      for (const obs of observers) obs.disconnect();
    };
  }, []);

  return { capabilities, metrics };
}
