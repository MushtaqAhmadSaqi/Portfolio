import { durations, usePointerFine, useReducedMotion } from './motion-tokens';

export function initNotebookMotion() {
  const root = document.documentElement;
  const reduce = useReducedMotion();
  const fine = usePointerFine();
  const visibility = () => root.toggleAttribute('data-foreground', !document.hidden);
  visibility();
  document.addEventListener('visibilitychange', visibility);

  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.scroll-sentinel');
  if (header && sentinel && 'IntersectionObserver' in window) {
    const glass = new IntersectionObserver(([record]) => {
      if (record) header.toggleAttribute('data-scrolled', !record.isIntersecting && record.boundingClientRect.bottom < 1);
    });
    glass.observe(sentinel);
  }

  const loadPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || reduce.matches || !fine.matches) return;
    document.removeEventListener('pointermove', loadPointer);
    void import('./pointer-motion').then(({ enablePointerMotion }) => enablePointerMotion());
  };
  document.addEventListener('pointermove', loadPointer, { passive: true });

  const hero = document.querySelector('[data-hero-title]');
  if (!reduce.matches && window.scrollY < 40 && !document.hidden) hero?.setAttribute('data-hero-ready', '');
  const note = document.querySelector('[data-paper-fold]');
  for (const event of ['pointerdown', 'focusin']) {
    note?.parentElement?.addEventListener(event, () => {
      if (!reduce.matches) note.setAttribute('data-folded', '');
    }, { once: true });
  }

  if (!('IntersectionObserver' in window)) return;
  const timeline = CSS.supports('animation-timeline: view()');
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target as HTMLElement;
      if (!reduce.matches && !document.hidden) {
        item.dataset.revealState = timeline && entry.intersectionRatio < .75 ? 'scroll' : 'enter';
      }
      reveal.unobserve(item);
    }
  }, { threshold: .08 });
  const settle = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .75) continue;
      settle.unobserve(entry.target);
      const item = entry.target as HTMLElement;
      if (item.dataset.revealState === 'scroll') item.dataset.revealState = 'done';
    }
  }, { threshold: .75 });
  const headings = document.querySelectorAll<HTMLElement>('.section-heading h2, #contact-title, .page-intro h1');
  for (const heading of headings) {
    reveal.observe(heading);
    if (timeline) settle.observe(heading);
  }

  const count = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      count.unobserve(entry.target);
      const digit = entry.target as HTMLElement;
      const final = digit.textContent ?? '';
      const end = Number(final.replaceAll(',', ''));
      if (reduce.matches || document.hidden || !Number.isSafeInteger(end) || end <= 0) continue;
      const format = new Intl.NumberFormat('en');
      const startTime = performance.now();
      let last = final;
      const advance = (now: number) => {
        const step = Math.min(1, (now - startTime) / durations.scene);
        const done = step === 1 || document.hidden || reduce.matches || !digit.isConnected;
        const value = done ? final : format.format(Math.round(end * (1 - (1 - step) ** 3)));
        if (value !== last) digit.textContent = last = value;
        if (!done) requestAnimationFrame(advance);
      };
      requestAnimationFrame(advance);
    }
  }, { threshold: .65 });
  for (const number of document.querySelectorAll('[data-count-value]')) count.observe(number);

  if (!timeline) {
    const photo = document.querySelector<HTMLElement>('[data-case-preview]');
    if (photo) {
      let frame = 0;
      let inView = false;
      const update = () => {
        frame = 0;
        if (!inView || document.hidden || reduce.matches) {
          photo.style.removeProperty('--photo-travel');
          return;
        }
        const bounds = photo.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
        photo.style.setProperty('--photo-travel', `${(progress * 10 - 5).toFixed(2)}px`);
      };
      const schedule = () => { if (inView && !frame) frame = requestAnimationFrame(update); };
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry?.isIntersecting ?? false;
        schedule();
      });
      observer.observe(photo);
      window.addEventListener('scroll', schedule, { passive: true });
      reduce.addEventListener('change', schedule);
    }
  }
}
