import { useEffect } from 'react';

/**
 * Progressive fallback for browsers without CSS Scroll-Driven Animations.
 * Zero runtime overhead on browsers supporting animation-timeline: scroll()/view().
 */
export function useScrollFallback(depKey: string) {
  useEffect(() => {
    const supportsScroll =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');
    const supportsView =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'view()');

    let cleanupScroll: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;

    if (!supportsScroll) {
      const updateProgress = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        doc.style.setProperty('--scroll-progress', ratio.toFixed(4));
      };
      updateProgress();
      window.addEventListener('scroll', updateProgress, { passive: true });
      cleanupScroll = () => window.removeEventListener('scroll', updateProgress);
    }

    if (!supportsView && typeof IntersectionObserver !== 'undefined') {
      const nodes = document.querySelectorAll('.scroll-chapter');
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      nodes.forEach((node) => observer?.observe(node));
    }

    return () => {
      cleanupScroll?.();
      observer?.disconnect();
    };
  }, [depKey]);
}
