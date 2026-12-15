'use client';

import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonVariant = 'filled' | 'tonal' | 'tertiary' | 'outlined' | 'text' | 'elevated' | 'toggle' | 'standard';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  variant?: ButtonVariant;
  icon?: string;
  iconFilled?: boolean;
  trailingIcon?: string;
  /** Square resting shape instead of round. */
  square?: boolean;
  /** Toggle state → aria-pressed; selected toggles morph round → square. */
  selected?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

/** M3 Expressive button: 5 sizes, shape morphs round → square (selected) → tighter (pressed). */
export function Button({ size = 'sm', variant = 'filled', icon, iconFilled, trailingIcon, square, selected, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} aria-pressed={selected} className={cn('btn', `btn-${size}`, `v-${variant}`, square && 'sq', 'sl spring', className)} {...rest}>
      {icon && <Icon name={icon} filled={iconFilled} />}
      {children}
      {trailingIcon && <Icon name={trailingIcon} />}
    </button>
  );
}

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: string;
  label: string;
  size?: 'sm' | 'md';
  width?: 'narrow' | 'default' | 'wide';
  variant?: ButtonVariant;
  selected?: boolean;
  filled?: boolean;
  badge?: number | string | 'dot';
  ref?: Ref<HTMLButtonElement>;
}

/** Icon button: narrow / default / wide widths, 40px or 56px tall. */
export function IconButton({ icon, label, size = 'sm', width = 'default', variant = 'standard', selected, filled, badge, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} aria-pressed={selected}
      className={cn('ibtn', size === 'md' && 'md', width !== 'default' && width, `v-${variant}`, 'sl spring', className)} {...rest}>
      <Icon name={icon} filled={filled} />
      {badge !== undefined && <span className={cn('badge', badge === 'dot' && 'dot')} aria-hidden="true">{badge === 'dot' ? '' : badge}</span>}
    </button>
  );
}
