import { durations, usePointerFine, useReducedMotion } from './motion-tokens';

type NavigationEvent = Event & { viewTransition?: ViewTransition; activation?: { entry?: { url?: string } } };
type PreviewReceipt = { pathname: string; slug: string; x: number; y: number; w: number; h: number; time: number };

const receiptKey = 'notebook-project-transition';
const reduce = useReducedMotion();
const fine = usePointerFine();
let themeTransition: ViewTransition | undefined;
reduce.addEventListener('change', () => { if (reduce.matches) themeTransition?.skipTransition(); });

function isNearViewport(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.bottom > -80 && rect.top < innerHeight + 80;
}

export function inkSpread(origin: HTMLElement | null, apply: () => void) {
  if (reduce.matches || !fine.matches || typeof document.startViewTransition !== 'function' ||
    !('Animation' in window) || !('animate' in document.documentElement) ||
    !CSS.supports('clip-path: circle(10px at 50% 50%)') || document.hidden) {
    apply();
    return;
  }
  if (themeTransition) {
    themeTransition.skipTransition();
    apply();
    return;
  }
  const root = document.documentElement;
  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.dataset.inkSpread = '';
  const change = document.startViewTransition(apply);
  themeTransition = change;
  void change.ready.then(() => {
    if (reduce.matches) {
      change.skipTransition();
      return;
    }
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, {
      duration: durations.scene,
      easing: 'cubic-bezier(.2,0,0,1)',
      pseudoElement: '::view-transition-new(root)',
    });
  }).catch(() => change.skipTransition());
  void change.finished.catch(() => {}).finally(() => {
    themeTransition = undefined;
    delete root.dataset.inkSpread;
  });
}

export function initProjectContinuity() {
  const previews = Array.from(document.querySelectorAll<HTMLElement>('[data-shared-preview]'));
  const portrait = document.querySelector<HTMLElement>('[data-shared-portrait]');
  const casePhoto = previews.find(item => item.hasAttribute('data-case-preview'));
  const native = 'onpageswap' in window && 'onpagereveal' in window;
  const slugOf = (url?: string) => url ? /^\/projects\/([a-z0-9-]+)\/?$/.exec(new URL(url, location.href).pathname)?.[1] : undefined;
  const pathOf = (url?: string) => url ? new URL(url, location.href).pathname : undefined;
  const isHomeAboutPair = (a?: string, b?: string) => (a === '/' && b === '/about') || (a === '/about' && b === '/');

  const forget = (el: HTMLElement, change?: ViewTransition) => {
    if (!change) return;
    // A quick second navigation may cancel the incoming transition before it is ready.
    void change.ready.catch(() => {});
    void change.finished.catch(() => {}).finally(() => el.style.removeProperty('view-transition-name'));
  };

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    delete document.documentElement.dataset.inkSpread;
    for (const el of previews) el.style.removeProperty('view-transition-name');
    portrait?.style.removeProperty('view-transition-name');
  });

  if (!previews.length && !portrait) return;

  if (native) {
    window.addEventListener('pageswap', event => {
      const { activation, viewTransition } = event as NavigationEvent;
      if (!viewTransition || reduce.matches) return;
      const targetUrl = activation?.entry?.url;
      const targetSlug = slugOf(targetUrl);
      const currentSlug = casePhoto?.dataset.sharedPreview;
      if (currentSlug && targetSlug && currentSlug !== targetSlug) return;

      const slug = targetSlug ?? currentSlug;
      const photo = previews.find(item => item.dataset.sharedPreview === slug);
      if (photo && slug && isNearViewport(photo)) {
        photo.style.viewTransitionName = `notebook-preview-${slug}`;
        forget(photo, viewTransition);
        return;
      }

      if (portrait && isHomeAboutPair(location.pathname, pathOf(targetUrl)) && isNearViewport(portrait)) {
        portrait.style.viewTransitionName = 'notebook-portrait';
        forget(portrait, viewTransition);
      }
    });

    window.addEventListener('pagereveal', event => {
      const { viewTransition } = event as NavigationEvent;
      if (!viewTransition || reduce.matches) return;
      const activation = (window as Window & { navigation?: { activation?: { from?: { url?: string } } } }).navigation?.activation;
      const from = activation?.from?.url || document.referrer;
      if (!from || new URL(from).origin !== location.origin) return;

      const fromSlug = slugOf(from);
      const currentSlug = casePhoto?.dataset.sharedPreview;
      if (currentSlug && fromSlug && currentSlug !== fromSlug) return;

      const slug = currentSlug ?? fromSlug;
      const photo = previews.find(item => item.dataset.sharedPreview === slug);
      if (photo && slug && isNearViewport(photo)) {
        photo.style.viewTransitionName = `notebook-preview-${slug}`;
        forget(photo, viewTransition);
        return;
      }

      if (portrait && isHomeAboutPair(pathOf(from), location.pathname) && isNearViewport(portrait)) {
        portrait.style.viewTransitionName = 'notebook-portrait';
        forget(portrait, viewTransition);
      }
    });
    return;
  }

  if (reduce.matches || !('animate' in Element.prototype)) return;
  if (casePhoto) {
    try {
      const receipt = JSON.parse(sessionStorage.getItem(receiptKey) ?? 'null') as PreviewReceipt | null;
      sessionStorage.removeItem(receiptKey);
      if (!receipt || receipt.pathname !== location.pathname || receipt.slug !== casePhoto.dataset.sharedPreview ||
        Date.now() - receipt.time > 2500) return;
      const box = casePhoto.getBoundingClientRect();
      if (!box.width || !box.height || !receipt.w || !receipt.h) return;
      const sx = Math.min(2, Math.max(.2, receipt.w / box.width));
      const sy = Math.min(2, Math.max(.2, receipt.h / box.height));
      const smooth = getComputedStyle(document.documentElement).getPropertyValue('--spring-smooth').trim() || 'cubic-bezier(.2,0,0,1)';
      casePhoto.animate([
        { transform: `translate(${receipt.x - box.left}px, ${receipt.y - box.top}px) scale(${sx}, ${sy})`, opacity: .64 },
        { transform: 'none', opacity: 1 },
      ], { duration: durations.scene, easing: smooth });
    } catch { /* A blocked or expired receipt leaves native navigation intact. */ }
    return;
  }

  document.addEventListener('click', event => {
    if (reduce.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey ||
      !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="/projects/"]');
    if (!link || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    const slug = slugOf(url.href);
    const photo = previews.find(item => item.dataset.sharedPreview === slug);
    if (!slug || !photo || url.origin !== location.origin) return;
    const { left: x, top: y, width: w, height: h } = photo.getBoundingClientRect();
    try { sessionStorage.setItem(receiptKey, JSON.stringify({ pathname: url.pathname, slug, x, y, w, h, time: Date.now() })); }
    catch { /* Allow the anchor's regular navigation. */ }
  });
}
