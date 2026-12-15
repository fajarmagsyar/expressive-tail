'use client';

import type { ShapeName } from 'expressivetail';
import { segments, type Customer, type Segment } from '../../data/customers';
import type { Tone } from '../../data/dashboard';
import { Shape, TONE } from '../ui';
import { hashIndex, initials } from '../orders/util';

const SHAPES_CYCLE: ShapeName[] = ['cookie9', 'flower8', 'clover4', 'sunny', 'pentagon', 'squircle', 'cookie6', 'burst12', 'softBurst', 'gem'];
const TONES: Tone[] = ['primary', 'tertiary', 'secondary'];
export const shapeOf = (c: Customer) => SHAPES_CYCLE[hashIndex(c.name, SHAPES_CYCLE.length)];
export const toneOf = (c: Customer) => TONES[hashIndex(c.email, 3)];
export { initials };

export function TagPills({ tags }: { tags: Segment[] }) {
  return <>{tags.map(t => <span key={t} className={`pill ${segments[t].cls}`}>{segments[t].label}</span>)}</>;
}

/** Shape avatar with initials (decorative — pair with visible name text). */
export function BigAvatar({ c, className = 'w-20 h-20' }: { c: Customer; className?: string }) {
  const tone = toneOf(c);
  return (
    <Shape shape={shapeOf(c)} fill={TONE[tone].fill} twist className={`${className} flex-none`}>
      <text x="24" y="29.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={TONE[tone].ink}>{initials(c.name)}</text>
    </Shape>
  );
}
