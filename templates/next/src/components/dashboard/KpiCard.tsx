'use client';

import { useEffect, useMemo, useState } from 'react';
import { shapePath, smoothPath } from 'expressivetail';
import type { Kpi } from '../../data/dashboard';
import { useCountUp, useEnter } from '../../lib/hooks';
import { springEasing } from '../../lib/motion';
import { IconButton, Icon } from '../ui';

const STYLE = {
  primary: { card: 'bg-primary text-on-primary', shape: 'var(--md-on-primary)', icon: 'text-primary' },
  tertiary: { card: 'bg-tertiary-container text-on-tertiary-container', shape: 'var(--md-tertiary)', icon: 'text-on-tertiary' },
  secondary: { card: 'bg-secondary-container text-on-secondary-container', shape: 'var(--md-secondary)', icon: 'text-on-secondary' },
  surface: { card: 'bg-surface-container-high text-on-surface', shape: 'var(--md-primary)', icon: 'text-on-primary' },
} as const;

export function KpiCard({ kpi, index }: { kpi: Kpi; index: number }) {
  const s = STYLE[kpi.tone];
  const ref = useEnter<HTMLElement>(index);
  const value = useCountUp(kpi.value, 120 + index * 90);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => setDrawn(true)); return () => cancelAnimationFrame(r); }, []);
  const line = useMemo(() => {
    const max = Math.max(...kpi.spark), min = Math.min(...kpi.spark);
    return smoothPath(kpi.spark.map((v, i) => [(i / (kpi.spark.length - 1)) * 200, 58 - ((v - min) / (max - min || 1)) * 50] as [number, number]));
  }, [kpi.spark]);
  const dec = kpi.decimals ?? 0;
  const up = kpi.delta >= 0;
  return (
    <section ref={ref} aria-label={kpi.label} className={`card lg:col-span-6 xl:col-span-3 ${s.card} relative overflow-hidden p-6 flex flex-col min-h-[220px] spring active:scale-[.98] group @container`}>
      <div className="flex items-center gap-3 relative z-10 min-w-0">
        <div className="relative w-12 h-12 grid place-items-center flex-none">
          <svg viewBox="0 0 48 48" className="absolute inset-0 w-12 h-12 transition-[rotate] duration-(--sd-slow) ease-spring-slow group-hover:rotate-90" aria-hidden="true"><path d={shapePath(kpi.shape)} fill={s.shape} /></svg>
          <Icon name={kpi.icon} filled className={`relative ${s.icon}`} />
        </div>
        <h2 className="font-semibold truncate min-w-0">{kpi.label}</h2>
        <IconButton icon="more_vert" label={`${kpi.label} options`} data-tip="Options" className="ml-auto text-current!" />
      </div>
      <div className="mt-auto relative z-10">
        <div className="display text-[clamp(28px,16cqi,46px)] tabular-nums whitespace-nowrap">
          {(kpi.prefix ?? '') + value.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (kpi.suffix ?? '')}
        </div>
        <span className="inline-flex items-center gap-1 h-7 px-2.5 mt-3 rounded-full bg-current/12 text-sm font-semibold">
          <Icon name={up ? 'trending_up' : 'trending_down'} className="text-[18px]" />{up ? '+' : ''}{kpi.delta}%
        </span>
      </div>
      <svg viewBox="0 0 200 64" preserveAspectRatio="none" className="absolute right-0 bottom-0 w-[62%] h-24 opacity-90" aria-hidden="true">
        <path d={`${line} L200,64 L0,64 Z`} fill="currentColor" opacity=".10" />
        <path d={line} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1"
          style={{ strokeDashoffset: drawn ? 0 : 1, transition: drawn ? `stroke-dashoffset 1.2s ${springEasing('--sp-slow')} ${200 + index * 90}ms` : undefined }} />
      </svg>
    </section>
  );
}
