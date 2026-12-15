'use client';

import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  label: string;
  variant?: 'filled' | 'outlined';
}

/** Filled / outlined text field with a spring-floated label. */
export function TextField({ label, variant = 'filled', className, ...input }: TextFieldProps) {
  return (
    <label className={cn('tf', variant, className)}>
      <input placeholder=" " {...input} />
      <span>{label}</span>
    </label>
  );
}
