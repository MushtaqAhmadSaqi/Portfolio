let activeModal: HTMLDialogElement | null = null;
const hiddenLandmarks = new Set<HTMLElement>();
let cachedHeader: HTMLElement | null | undefined;

export const hasOpenModal = () => activeModal !== null;

function getHeader() {
  if (cachedHeader === undefined) {
    cachedHeader = document.querySelector<HTMLElement>('.site-header');
  }
  return cachedHeader;
}

function getLandmarks() {
  const nodes: HTMLElement[] = [];
  for (const child of document.body.children) {
    if (
      child instanceof HTMLElement &&
      !child.matches('dialog, .modal-scrim, #toast, script, style')
    ) {
      nodes.push(child);
    }
  }
  return nodes;
}

function hideBackground() {
  for (const el of getLandmarks()) {
    if (el.getAttribute('aria-hidden') !== 'true') {
      el.setAttribute('aria-hidden', 'true');
      hiddenLandmarks.add(el);
    }
  }
  const header = getHeader();
  if (header?.hasAttribute('data-scrolled')) {
    header.setAttribute('data-modal-open', '');
  }
}

function restoreBackground() {
  for (const el of hiddenLandmarks) {
    el.removeAttribute('aria-hidden');
  }
  hiddenLandmarks.clear();
  getHeader()?.removeAttribute('data-modal-open');
}

const FOCUSABLE =
  'video[controls], a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusable(dialog: HTMLDialogElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    el => !el.closest('[hidden]') && el.getAttribute('aria-hidden') !== 'true',
  );
}

export interface ModalOptions {
  focusTarget: () => HTMLElement | null;
  onBeforeOpen?: () => void;
  onAfterClose?: () => void;
  shouldIgnoreEscape?: () => boolean;
}

export interface ModalController {
  open: (trigger?: HTMLElement | null) => void;
  close: () => void;
  clearPreviousFocus: () => void;
  isOpen: () => boolean;
}

export function createModal(
  dialog: HTMLDialogElement,
  scrim: HTMLElement,
  opts: ModalOptions,
): ModalController {
  if (dialog.parentElement !== document.body) {
    document.body.append(scrim, dialog);
  }
  dialog.inert = true;

  let previousFocus: HTMLElement | null = null;
  let closing = false;

  const focusDialogTarget = () => {
    const target = opts.focusTarget() ?? getFocusable(dialog)[0] ?? dialog;
    if (target === dialog && !dialog.hasAttribute('tabindex')) {
      dialog.tabIndex = -1;
    }
    target.focus({ preventScroll: true });
  };

  const open = (trigger?: HTMLElement | null) => {
    if (dialog.open || activeModal) return;
    previousFocus =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : trigger ?? null;

    opts.onBeforeOpen?.();

    dialog.inert = false;
    dialog.setAttribute('aria-modal', 'true');
    scrim.dataset.open = '';

    activeModal = dialog;
    dialog.show();
    if (document.activeElement !== opts.focusTarget()) focusDialogTarget();
    // Move focus first so the opener is never hidden from AT while it has focus.
    hideBackground();

    document.dispatchEvent(new CustomEvent('notebook:modal', { detail: { open: true } }));
  };

  const close = () => {
    if (!dialog.open || closing) return;
    closing = true;

    activeModal = null;
    restoreBackground();
    delete scrim.dataset.open;

    const restoreTo = previousFocus;
    previousFocus = null;
    if (restoreTo && restoreTo.isConnected && document.activeElement !== restoreTo) {
      restoreTo.focus({ preventScroll: true });
    }

    dialog.close();
    dialog.removeAttribute('aria-modal');
    dialog.inert = true;

    opts.onAfterClose?.();
    document.dispatchEvent(new CustomEvent('notebook:modal', { detail: { open: false } }));
    closing = false;
  };

  scrim.addEventListener('click', close);
  scrim.addEventListener('wheel', event => event.preventDefault(), { passive: false });

  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = getFocusable(dialog);
    if (!controls.length) {
      event.preventDefault();
      return;
    }
    const first = controls[0]!;
    const last = controls[controls.length - 1]!;
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !dialog.contains(current))) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (current === last || !dialog.contains(current))) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', event => {
    if (
      event.key === 'Escape' &&
      dialog.open &&
      !event.isComposing &&
      !opts.shouldIgnoreEscape?.()
    ) {
      event.preventDefault();
      close();
    }
  });

  document.addEventListener('focusin', event => {
    if (!dialog.open || closing) return;
    const target = event.target;
    if (target instanceof Node && !dialog.contains(target)) {
      focusDialogTarget();
    }
  });

  window.addEventListener('pagehide', () => {
    if (dialog.open) close();
  });

  return {
    open,
    close,
    clearPreviousFocus: () => {
      previousFocus = null;
    },
    isOpen: () => dialog.open,
  };
}
