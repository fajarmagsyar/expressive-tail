'use client';

import type { CSSProperties } from 'react';
import { cn } from '../../lib/cn';

/** M3 slider with a custom range and value prefix (the shared Slider is fixed to 0–100). */
export function PriceSlider({ value, min, max, onChange, label, prefix = '', name, className }: {
  value: number; min: number; max: number; onChange: (v: number) => void; label: string; prefix?: string; name?: string; className?: string;
}) {
  return (
    <div className={cn('slider', className)} style={{ '--v': (value - min) / (max - min) } as CSSProperties}>
      <div className="sa" /><div className="sh" /><div className="si" />
      <div className="lbl" aria-hidden="true">{prefix}{value}</div>
      <input type="range" name={name} min={min} max={max} value={value} aria-label={label} onChange={e => onChange(+e.target.value)} />
    </div>
  );
}
