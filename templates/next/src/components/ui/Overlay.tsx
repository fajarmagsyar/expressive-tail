'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { trapFocus } from 'expressivetail';
import { cn } from '../../lib/cn';

/**
 * Modal behaviour for dialogs, sheets and drawers: focus trap (focus returns to the opener on close),
 * Escape to close. Render the element with `inert={!open}` so closed overlays leave the tab order.
 */
// open modals, innermost last: only the top one reacts to Escape
const stack: symbol[] = [];

export function useModal(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void, initial?: () => HTMLElement | null) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open || !ref.current) return;
    const el = ref.current;
    const me = Symbol('modal');
    stack.push(me);
    let release = () => {};
    const t = setTimeout(() => { release = trapFocus(el, { initial: initial?.() ?? null }); }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || stack[stack.length - 1] !== me) return;
      e.stopImmediatePropagation();
      close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); stack.splice(stack.indexOf(me), 1); release(); };
  }, [open]);
}

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name (or pass labelledBy). */
  label?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

/** Side sheet that springs in from the right (order details, profiles, task details). */
export function Sheet({ open, onClose, label, labelledBy, className, children }: SheetProps) {
  const ref = useRef<HTMLElement>(null);
  useModal(ref, open, onClose);
  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <aside ref={ref} className={cn('sheet', open && 'open', className)} role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy} inert={!open}>
        {children}
      </aside>
    </>
  );
}

/** Modal navigation drawer from the left (mobile). */
export function Drawer({ open, onClose, label = 'Navigation', children }: { open: boolean; onClose: () => void; label?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, open, onClose, () => ref.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <div ref={ref} className={cn('drawer', open && 'open')} role="dialog" aria-modal="true" aria-label={label} inert={!open}>{children}</div>
    </>
  );
}
