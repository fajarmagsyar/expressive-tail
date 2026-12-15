'use client';

import type { CSSProperties } from 'react';
import { cn } from '../../lib/cn';

export interface IconProps { name: string; filled?: boolean; className?: string; style?: CSSProperties }

/** Material Symbols Rounded icon. `filled` animates the FILL axis. */
export function Icon({ name, filled, className, style }: IconProps) {
  return <span className={cn('ms', filled && 'filled', className)} style={style} aria-hidden="true">{name}</span>;
}
