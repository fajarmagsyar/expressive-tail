'use client';

import { useEffect, useState } from 'react';
import { traffic } from '../../data/dashboard';
import { cn } from '../../lib/cn';
import { Shape, StatusPill } from '../ui';

const R = 48, C = 2 * Math.PI * R, SW = 16, GAP = SW + 7;

export function TrafficDonut() {
  const [drawn, setDrawn] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setDrawn(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, []);
  let start = 0;
  const segs = traffic.map(t => { const len = (t.value / 100) * C; const s = { offset: -start - GAP / 2, len: Math.max(0.1, len - GAP) }; start += len; return s; });
  const f = focus === null ? null : traffic[focus];
  return (
    <section className="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="headline text-2xl">Traffic</h2><StatusPill status="ok">Live</StatusPill>
      </div>
      <div className="relative self-center my-5 w-[210px] h-[210px]">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" onPointerLeave={() => setFocus(null)} role="img" aria-label="Traffic sources">
          {traffic.map((t, i) => (
            <circle key={t.label} cx="60" cy="60" r={R} fill="none" stroke={t.color} strokeLinecap="round"
              strokeWidth={focus === i ? SW + 6 : SW} strokeDasharray={`${drawn ? segs[i].len : 0} ${C}`} strokeDashoffset={segs[i].offset}
              style={{ transition: `stroke-dasharray var(--sd-slow) var(--sp-slow) ${i * 90}ms, stroke-width var(--sd) var(--sp), opacity .2s`, cursor: 'pointer', opacity: focus === null || focus === i ? 1 : 0.35 }}
              onPointerOver={() => setFocus(i)} />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
          <div><div className="display text-[44px]">{f ? `${f.value}%` : '48.2k'}</div><div className="text-sm text-on-surface-variant font-medium">{f ? f.label : 'visits this week'}</div></div>
        </div>
      </div>
      <div className="xlist mt-auto" onPointerLeave={() => setFocus(null)}>
        {traffic.map((t, i) => (
          <div key={t.label} className={cn('spring flex items-center gap-3 px-3 py-2.5 bg-surface-container cursor-pointer', focus === i && 'bg-secondary-container!')} onPointerOver={() => setFocus(i)}>
            <Shape shape={t.shape} fill={t.color} twist className="w-7 h-7" />
            <span className="flex-1 text-sm font-medium">{t.label}</span>
            <span className="font-bold tabular-nums">{t.value}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
