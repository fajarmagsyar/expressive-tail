'use client';

import { useEffect, useRef } from 'react';
import { wavyCircular, wavyLinear, type ProgressController } from 'expressivetail';
import { cn } from '../../lib/cn';

interface Common {
  /** 0..1 */
  value?: number;
  indeterminate?: boolean;
  color?: string;
  track?: string;
  stroke?: number;
  amplitude?: number;
  /** ms before animating from 0 to the first value. */
  delay?: number;
  className?: string;
  label?: string;
}

function useProgress(create: (svg: SVGSVGElement) => ProgressController, deps: unknown[], value: number, delay: number) {
  const ref = useRef<SVGSVGElement>(null);
  const ctrl = useRef<ProgressController | null>(null);
  const latest = useRef(value);
  latest.current = value;
  const first = useRef(true);
  useEffect(() => {
    first.current = true; // the value effect below must not re-set right after (re)creation
    const c = create(ref.current!);
    ctrl.current = c;
    const t = setTimeout(() => c.set(latest.current), delay);
    return () => { clearTimeout(t); c.destroy(); ctrl.current = null; };
  }, deps);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    ctrl.current?.set(value);
  }, [value]);
  return ref;
}

/** Wavy linear progress (determinate or indeterminate). */
export function WavyLinear({ value = 0, indeterminate = false, color = 'var(--md-primary)', track = 'var(--md-secondary-container)', stroke = 4, amplitude = 3, wavelength = 36, delay = 0, className, label }: Common & { wavelength?: number }) {
  const ref = useProgress(svg => wavyLinear(svg, { value: 0, indeterminate, color, track, stroke, amplitude, wavelength }), [indeterminate, color, track, stroke, amplitude, wavelength], value, delay);
  return <svg ref={ref} className={cn('w-full h-4 block', className)} role="progressbar" aria-label={label} aria-valuenow={indeterminate ? undefined : Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} />;
}

/** Wavy circular progress in a 48×48 viewBox. */
export function WavyCircular({ value = 0, indeterminate = false, color = 'var(--md-primary)', track = 'var(--md-secondary-container)', stroke = 4, amplitude = 1.3, waves = 10, delay = 0, className, label }: Common & { waves?: number }) {
  const ref = useProgress(svg => wavyCircular(svg, { value: 0, indeterminate, color, track, stroke, amplitude, waves }), [indeterminate, color, track, stroke, amplitude, waves], value, delay);
  return <svg ref={ref} viewBox="0 0 48 48" className={className} role="progressbar" aria-label={label} aria-valuenow={indeterminate ? undefined : Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} />;
}
