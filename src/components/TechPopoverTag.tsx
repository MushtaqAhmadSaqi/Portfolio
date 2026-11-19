import React, { useId, useRef } from 'react';
import type { TechTooltipMeta } from '../types';

interface TechPopoverTagProps {
  tag: string;
  meta?: TechTooltipMeta;
}

/**
 * Native Top-Layer Tech-Stack Hovercard using Popover API + CSS Anchor Positioning.
 * Accessible via both pointer hover and keyboard focus, with clean bounding-rect fallback.
 */
export const TechPopoverTag: React.FC<TechPopoverTagProps> = ({ tag, meta }) => {
  const uid = useId().replace(/:/g, '');
  const anchorName = `--tech-${uid}`;
  const popoverId = `popover-${uid}`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const openPopover = () => {
    const pop = popoverRef.current as (HTMLDivElement & {
      showPopover?: () => void;
    }) | null;
    if (!pop) return;

    // Fallback manual positioning if CSS Anchor Positioning is unsupported
    const supportsAnchor =
      typeof CSS !== 'undefined' && CSS.supports('position-area', 'top');
    if (!supportsAnchor && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      pop.style.position = 'fixed';
      pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 312, rect.left))}px`;
      pop.style.top = `${Math.max(12, rect.top - 128)}px`;
    }

    try {
      if (!pop.matches(':popover-open')) {
        pop.showPopover?.();
      }
    } catch {
      // Ignore if browser lacks Popover API
    }
  };

  const closePopover = () => {
    const pop = popoverRef.current as (HTMLDivElement & {
      hidePopover?: () => void;
    }) | null;
    if (!pop) return;
    try {
      if (pop.matches(':popover-open')) {
        pop.hidePopover?.();
      }
    } catch {
      // Ignore
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="tech-anchor-trigger"
        style={{ anchorName } as React.CSSProperties}
        aria-describedby={popoverId}
        onMouseEnter={openPopover}
        onMouseLeave={closePopover}
        onFocus={openPopover}
        onBlur={closePopover}
      >
        {tag}
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        role="tooltip"
        className="tech-popover"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
        {...({ popover: 'manual' } as Record<string, string>)}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: '0.35rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8125rem',
          }}
        >
          <strong style={{ color: 'var(--ink)' }}>{meta?.name ?? tag}</strong>
          <span style={{ color: 'var(--accent)' }}>{meta?.category ?? 'Stack'}</span>
        </div>
        <p
          style={{
            margin: 0,
            fontSize: '0.875rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.45,
          }}
        >
          {meta?.roleInStack ?? `Used in production workflows across ${tag}.`}
        </p>
        {meta?.usedIn?.length ? (
          <p
            style={{
              margin: '0.5rem 0 0',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: 'var(--ink-muted)',
            }}
          >
            Used in: {meta.usedIn.join(' · ')}
          </p>
        ) : null}
      </div>
    </>
  );
};
