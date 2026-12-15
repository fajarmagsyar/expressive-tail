'use client';

import { useEffect, useRef } from 'react';
import { wavyCircular } from 'expressivetail';

/** Wavy ring that springs to `value` after `delay`; labelled by an external heading. */
export function StatRing({ value, color, labelledBy, delay }: { value: number; color: string; labelledBy: string; delay: number }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const r = wavyCircular(ref.current!, { value: 0, stroke: 4, amplitude: 1.1, waves: 9, color: `var(--md-${color})`, track: `color-mix(in srgb, var(--md-${color}) 22%, transparent)` });
    const t = setTimeout(() => r.set(Math.max(0.04, value)), delay);
    return () => { clearTimeout(t); r.destroy(); };
  }, [value, color, delay]);
  return <svg ref={ref} viewBox="0 0 48 48" className="w-24 h-24" role="progressbar" aria-labelledby={labelledBy} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} />;
}
