import React, { startTransition } from 'react';

type ViewTransitionProps = {
  name?: string;
  default?: string;
  enter?: string | Record<string, string>;
  exit?: string | Record<string, string>;
  share?: string | Record<string, string>;
  update?: string | Record<string, string>;
  children: React.ReactNode;
};

// Runtime lookup for React 19.3+ native ViewTransition & addTransitionType
const ReactRuntime = React as unknown as {
  ViewTransition?: React.ComponentType<ViewTransitionProps>;
  unstable_ViewTransition?: React.ComponentType<ViewTransitionProps>;
  addTransitionType?: (type: string) => void;
  unstable_addTransitionType?: (type: string) => void;
};

const NativeViewTransition =
  ReactRuntime.ViewTransition ?? ReactRuntime.unstable_ViewTransition ?? null;

export const ViewTransitionBoundary: React.FC<ViewTransitionProps> = ({
  children,
  ...props
}) => {
  if (NativeViewTransition) {
    return React.createElement(NativeViewTransition, props, children);
  }
  return React.createElement(React.Fragment, null, children);
};

export function runViewTransition(
  updateFn: () => void,
  transitionTypes: string[] = []
): void {
  const addType =
    ReactRuntime.addTransitionType ?? ReactRuntime.unstable_addTransitionType;

  // Prefer React 19.3+ startTransition + addTransitionType when native VT exists
  if (NativeViewTransition) {
    startTransition(() => {
      if (typeof addType === 'function') {
        for (const t of transitionTypes) {
          addType(t);
        }
      }
      updateFn();
    });
    return;
  }

  // Fallback to native document.startViewTransition if available
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => void;
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof doc.startViewTransition === 'function' && !reducedMotion) {
    doc.startViewTransition(() => {
      startTransition(updateFn);
    });
    return;
  }

  startTransition(updateFn);
}
