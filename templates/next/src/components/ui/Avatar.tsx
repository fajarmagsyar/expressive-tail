'use client';

import type { ReactNode } from 'react';
import type { ShapeName } from 'expressivetail';
import type { Tone } from '../../data/dashboard';
import { cn } from '../../lib/cn';
import { Shape } from './Shapes';

export type AvatarTone = Tone | 'error';
export const TONE: Record<AvatarTone, { fill: string; ink: string; strong: string }> = {
  primary: { fill: 'var(--md-primary-container)', ink: 'var(--md-on-primary-container)', strong: 'var(--md-primary)' },
  secondary: { fill: 'var(--md-secondary-container)', ink: 'var(--md-on-secondary-container)', strong: 'var(--md-secondary)' },
  tertiary: { fill: 'var(--md-tertiary-container)', ink: 'var(--md-on-tertiary-container)', strong: 'var(--md-tertiary)' },
  error: { fill: 'var(--md-error-container)', ink: 'var(--md-on-error-container)', strong: 'var(--md-error)' },
};

const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

/** Shape-masked initials avatar. */
export function Avatar({ name, shape, tone = 'primary', className = 'w-10 h-10' }: { name: string; shape: ShapeName; tone?: AvatarTone; className?: string }) {
  return (
    <Shape shape={shape} fill={TONE[tone].fill} twist className={cn('flex-none', className)}>
      <text x="24" y="29.5" textAnchor="middle" fontSize="15" fontWeight="760" fill={TONE[tone].ink}>{initials(name)}</text>
    </Shape>
  );
}

/** Status pill with a leading dot. */
export function StatusPill({ status, children }: { status: 'ok' | 'warn' | 'err' | 'idle'; children: ReactNode }) {
  return <span className={`pill ${status}`}>{children}</span>;
}
