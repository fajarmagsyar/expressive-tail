'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { SHAPE_NAMES, type MorphController, type ShapeName } from 'expressivetail';
import { cn } from '../../lib/cn';
import { useModal } from './Overlay';
import { MorphPath } from './Shapes';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** Shapes the header blob morphs into each time the dialog opens. */
  shapes?: ShapeName[];
  /** Fill of the header shape. */
  shapeFill?: string;
  /** 'alertdialog' for destructive confirmations. */
  role?: 'dialog' | 'alertdialog';
  className?: string;
  children?: ReactNode;
}

/** Modal dialog that springs in; focus is trapped and restored; its header shape morphs on every open. */
export function Dialog({ open, onClose, title, description, shapes = ['flower8', 'cookie12', 'clover4', 'softBurst', 'sunny'], shapeFill = 'var(--md-primary-container)', role = 'dialog', className, children }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shape = useRef<MorphController | null>(null);
  const id = useId();
  useModal(ref, open, onClose, () => ref.current?.querySelector<HTMLElement>('input, textarea, select') ?? null);

  useEffect(() => {
    if (!open) return;
    shape.current?.set('circle');
    const t = setTimeout(() => shape.current?.to(shapes[Math.floor(Math.random() * shapes.length)] ?? SHAPE_NAMES[0]), 120);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <div ref={ref} className={cn('dialog', open && 'open', className)} role={role} aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={description ? `${id}-d` : undefined} inert={!open}>
        <div className="flex items-start gap-4">
          <svg viewBox="0 0 48 48" className="w-14 h-14 flex-none" aria-hidden="true"><MorphPath shape="cookie9" fill={shapeFill} controllerRef={shape} /></svg>
          <div className="min-w-0">
            <h2 id={`${id}-t`} className="headline text-2xl">{title}</h2>
            {description && <p id={`${id}-d`} className="text-sm text-on-surface-variant mt-1">{description}</p>}
          </div>
        </div>
        {children}
      </div>
    </>
  );
}
