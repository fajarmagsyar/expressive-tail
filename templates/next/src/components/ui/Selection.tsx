'use client';

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> { selected?: boolean; children: ReactNode }
/** Filter chip — the check slides in and the chip turns tonal when selected. */
export function Chip({ selected = false, className, children, type = 'button', ...rest }: ChipProps) {
  return (
    <button type={type} aria-pressed={selected} className={cn('chip sl spring', className)} {...rest}>
      <Icon name="check" className="chk" />{children}
    </button>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** M3 switch: thumb grows and gains a check when on, squishes while pressed. */
export function Switch({ className, as = 'label', ...input }: InputProps & { as?: 'label' | 'span' }) {
  const Tag = as;
  return (
    <Tag className={cn('sw', className)}>
      <input type="checkbox" role="switch" {...input} />
      <span className="track"><span className="thumb"><Icon name="check" /></span></span>
    </Tag>
  );
}

/** Checkbox: box rounds off and the check pops on a spring. */
export function Checkbox({ className, indeterminate, as = 'label', label, ...input }: InputProps & { indeterminate?: boolean; as?: 'label' | 'span'; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  const Tag = as;
  return (
    <Tag className={cn('cb', className)} aria-label={label}>
      <input ref={ref} type="checkbox" {...input} />
      <span className="box"><Icon name="check" /></span>
    </Tag>
  );
}

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (v: number) => void;
  size?: 'default' | 'xl';
  icon?: string;
  label: string;
  className?: string;
}
/** M3 Expressive slider: thick track, gapped bar handle, stop dot, value bubble while dragging. */
export function Slider({ value, defaultValue = 50, onChange, size = 'default', icon, label, className }: SliderProps) {
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  return (
    <div className={cn('slider', size === 'xl' && 'xl', className)} style={{ '--v': v / 100 } as CSSProperties}>
      <div className="sa">{icon && <Icon name={icon} />}</div>
      <div className="sh" />
      <div className="si" />
      <div className="lbl" aria-hidden="true">{v}</div>
      <input type="range" min={0} max={100} value={v} aria-label={label}
        onChange={e => { const n = +e.target.value; setInner(n); onChange?.(n); }} />
    </div>
  );
}
