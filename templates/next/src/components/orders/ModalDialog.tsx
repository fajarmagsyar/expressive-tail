'use client';

import { useRef, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useModal } from '../ui';

/**
 * Bare `.dialog` surface with focus trap + Escape (shared useModal), for dialogs whose layout
 * differs from the shared <Dialog> header. `scrim={false}` when stacked over another modal's scrim.
 */
export function ModalDialog({ open, onClose, role = 'dialog', labelledBy, describedBy, initial, scrim = true, className, children }: {
  open: boolean; onClose: () => void; role?: 'dialog' | 'alertdialog'; labelledBy: string; describedBy?: string;
  initial?: (el: HTMLElement) => HTMLElement | null; scrim?: boolean; className?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, open, onClose, () => (ref.current && initial ? initial(ref.current) : null));
  return (
    <>
      {scrim && <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />}
      <div ref={ref} className={cn('dialog', open && 'open', className)} role={role} aria-modal="true" aria-labelledby={labelledBy} aria-describedby={describedBy} inert={!open}>
        {children}
      </div>
    </>
  );
}
