'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { morph, shapePath, type MorphController } from 'expressivetail';
import type { CatalogProduct } from '../../data/products';
import { TONE } from '../ui';

export interface ArtHandle { to: (shape: string) => void }

/** Generated product art, clipped by a shape that can morph (on hover/focus via the handle). */
export function ProductArt({ p, className, ref }: { p: CatalogProduct; className: string; ref?: Ref<ArtHandle> }) {
  const path = useRef<SVGPathElement>(null);
  const ctrl = useRef<MorphController | null>(null);
  useImperativeHandle(ref, () => ({
    to: shape => {
      if (!ctrl.current && path.current) ctrl.current = morph(path.current, { shape: p.shape, cx: 0.5, cy: 0.5, r: 0.5, prec: 4 });
      ctrl.current?.to(shape);
    },
  }), [p.shape]);
  useEffect(() => () => { ctrl.current?.destroy(); ctrl.current = null; }, []);
  const id = `pc-${p.id}`;
  return (
    <svg viewBox="0 0 1 1" className={className} aria-hidden="true">
      <defs><clipPath id={id} clipPathUnits="objectBoundingBox"><path ref={path} d={shapePath(p.shape, 0.5, 0.5, 0.5, 0, 4)} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width="1" height="1" fill={TONE[p.a].fill} />
        <circle cx=".66" cy=".36" r=".17" fill={TONE[p.b].strong} />
        <ellipse cx=".18" cy="1.02" rx=".62" ry=".36" fill={TONE[p.b].fill} />
        <ellipse cx=".72" cy="1.08" rx=".7" ry=".4" fill={TONE[p.a].strong} />
      </g>
    </svg>
  );
}
