'use client';

import { useEffect, useMemo, useRef, type ReactNode, type RefObject, type SVGProps } from 'react';
import { loadingIndicator, morph, shapePath, type MorphController, type ShapeName } from 'expressivetail';
import { cn } from '../../lib/cn';

export interface ShapeProps extends Omit<SVGProps<SVGSVGElement>, 'fill'> {
  shape: ShapeName;
  fill?: string;
  /** Rotate + scale on hover. */
  twist?: boolean;
  spin?: 'slow' | 'rev';
  children?: ReactNode;
}

/** Static M3 shape in a 48×48 viewBox. Extra children render on top (text, etc.). */
export function Shape({ shape, fill = 'var(--md-primary)', twist, spin, className, children, ...rest }: ShapeProps) {
  const d = useMemo(() => shapePath(shape), [shape]);
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={cn(twist && 'hover-twist', className)} {...rest}>
      <path d={d} fill={fill} className={spin === 'slow' ? 'spin-slow' : spin === 'rev' ? 'spin-rev' : undefined} />
      {children}
    </svg>
  );
}

export interface MorphPathProps {
  shape: ShapeName;
  cx?: number; cy?: number; r?: number;
  fill?: string;
  className?: string;
  /** ms to wait before morphing on shape change. */
  delay?: number;
  /** Receives the imperative controller (`to`, `set`). */
  controllerRef?: RefObject<MorphController | null>;
}

/** A <path> that spring-morphs whenever `shape` changes. Use inside your own <svg>. */
export function MorphPath({ shape, cx = 24, cy = 24, r = 24, fill, className, delay = 0, controllerRef }: MorphPathProps) {
  const ref = useRef<SVGPathElement>(null);
  const ctrl = useRef<MorphController | null>(null);
  useEffect(() => {
    const c = morph(ref.current!, { shape, cx, cy, r });
    ctrl.current = c;
    if (controllerRef) controllerRef.current = c;
    return () => { c.destroy(); ctrl.current = null; };
  }, [cx, cy, r]);
  useEffect(() => {
    const t = setTimeout(() => ctrl.current?.to(shape), delay);
    return () => clearTimeout(t);
  }, [shape, delay]);
  return <path ref={ref} fill={fill} className={className} />;
}

/** Morphing shape in its own 48×48 svg. */
export function MorphShape({ className, ...p }: MorphPathProps) {
  return <svg viewBox="0 0 48 48" className={className} aria-hidden="true"><MorphPath {...p} className={undefined} /></svg>;
}

/** M3 Expressive loading indicator: morphs through shapes while spinning. */
export function LoadingIndicator({ className, fill = 'var(--md-primary)', offset = 0, label = 'Loading' }: { className?: string; fill?: string; offset?: number; label?: string }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => loadingIndicator(ref.current!, { offset }), [offset]);
  return <svg viewBox="0 0 48 48" className={className} role="progressbar" aria-label={label}><path ref={ref} fill={fill} /></svg>;
}
