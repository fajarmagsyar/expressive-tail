'use client';

import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from '../ui';

export interface SegOption<T extends string> { value: T; label?: ReactNode; icon?: string; ariaLabel?: string; tip?: string }

/**
 * Connected single-select group (`.cgroup`), like the shared ConnectedGroup but with per-button
 * tooltips, icon-only segments and button classes — used by the view toggles and range pickers.
 */
export function Segmented<T extends string>({ options, value, onChange, label, labelledBy, size, check, buttonClassName, className }: {
  options: SegOption<T>[]; value: T; onChange: (v: T) => void;
  label?: string; labelledBy?: string; size?: 'sm' | 'md'; check?: boolean; buttonClassName?: string; className?: string;
}) {
  return (
    <div className={cn('cgroup', size, className)} role="group" aria-label={label} aria-labelledby={labelledBy}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" className={cn('sl spring', buttonClassName)} aria-pressed={on} aria-label={o.ariaLabel} data-tip={o.tip}
            onClick={() => onChange(o.value)}>
            {check && on && <Icon name="check" className="sel" />}
            {o.icon && <Icon name={o.icon} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
