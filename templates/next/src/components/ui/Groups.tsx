'use client';

import { useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useDismiss } from '../../lib/hooks';
import { Button, type ButtonVariant } from './Button';
import { Icon } from './Icon';
import { Menu, MenuItem } from './Menu';

/** Standard button group — the pressed button widens and neighbours yield. */
export function ButtonGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('sgroup', className)} role="group">{children}</div>;
}

export interface GroupOption<T extends string> { value: T; label: ReactNode; icon?: string; ariaLabel?: string }
export interface ConnectedGroupProps<T extends string> {
  options: GroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'default' | 'md';
  /** Show a check icon on the selected segment. */
  showCheck?: boolean;
  className?: string;
  label?: string;
}

/** Connected (segmented) single-select group. Selected segment morphs to a pill. */
export function ConnectedGroup<T extends string>({ options, value, onChange, size = 'default', showCheck, className, label }: ConnectedGroupProps<T>) {
  return (
    <div className={cn('cgroup', size !== 'default' && size, className)} role="group" aria-label={label}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" className="sl spring" aria-pressed={on} aria-label={o.ariaLabel} onClick={() => onChange(o.value)}>
            {showCheck && on ? <Icon name="check" /> : o.icon && <Icon name={o.icon} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export interface SplitButtonProps {
  label: ReactNode;
  icon?: string;
  size?: 'sm' | 'md';
  variant?: ButtonVariant;
  onClick?: () => void;
  items: { icon: string; label: string; onClick?: () => void }[];
}

/** Split button: primary action + menu trigger; trigger turns round and its chevron flips when open. */
export function SplitButton({ label, icon, size = 'sm', variant = 'filled', onClick, items }: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  return (
    <div ref={ref} className={cn('split', size === 'md' && 'md')}>
      <Button size={size} variant={variant} icon={icon} className="lead" onClick={onClick}>{label}</Button>
      <Button size={size} variant={variant} className="trail" aria-expanded={open} aria-haspopup="menu" aria-label="More options" onClick={() => setOpen(o => !o)}>
        <Icon name="keyboard_arrow_down" />
      </Button>
      <Menu open={open}>
        {items.map(it => <MenuItem key={it.label} icon={it.icon} onClick={() => { it.onClick?.(); setOpen(false); }}>{it.label}</MenuItem>)}
      </Menu>
    </div>
  );
}
