'use client';

import { TONE } from '../ui';
import type { Art as ArtSpec } from '../../data/messages';

/** Decorative shape-clipped "photo" (uses the clip paths installed by the shell). */
export function Art({ art, className = 'w-full h-full' }: { art: ArtSpec; className?: string }) {
  return (
    <svg viewBox="0 0 1 1" className={className} aria-hidden="true">
      <g clipPath={`url(#clip-${art.shape})`}>
        <rect width="1" height="1" fill={TONE[art.a].fill} />
        <circle cx=".7" cy=".32" r=".28" fill={TONE[art.b].strong} />
        <rect y=".62" width="1" height=".4" fill={TONE[art.a].strong} />
      </g>
    </svg>
  );
}
