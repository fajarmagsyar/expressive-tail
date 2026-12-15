'use client';

import { useState } from 'react';
import { useCountUp } from '../../lib/hooks';
import { ConnectedGroup, IconButton, WavyCircular } from '../ui';

const QUARTERS = {
  Q1: { v: 0.94, sub: '$1.31M of $1.4M' },
  Q2: { v: 1, sub: '$1.46M of $1.45M' },
  Q3: { v: 0.88, sub: '$1.29M of $1.47M' },
  Q4: { v: 0.72, sub: '$1.08M of $1.5M' },
} as const;
type Q = keyof typeof QUARTERS;

export function GoalCard() {
  const [q, setQ] = useState<Q>('Q4');
  const { v, sub } = QUARTERS[q];
  const pct = useCountUp(v, 250);
  return (
    <section className="card sm:col-span-2 lg:col-span-4 bg-tertiary-container text-on-tertiary-container p-7 flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="headline text-2xl">Quarterly goal</h2>
        <IconButton icon="more_vert" label="More" className="text-on-tertiary-container!" />
      </div>
      <div className="relative self-center my-3 w-full max-w-[270px] aspect-square">
        <WavyCircular value={v} delay={250} stroke={3.4} amplitude={1.1} waves={12} color="var(--md-tertiary)" track="color-mix(in srgb, var(--md-tertiary) 22%, transparent)" className="w-full h-full" label="Quarterly goal progress" />
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><div className="display text-[64px]">{Math.round(pct * 100)}%</div><div className="text-sm font-semibold opacity-75">{sub}</div></div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-auto mb-4">
        <div className="rounded-md bg-tertiary/10 px-4 py-3"><div className="text-xs font-semibold opacity-75">Days left</div><div className="headline text-2xl">16</div></div>
        <div className="rounded-md bg-tertiary/10 px-4 py-3"><div className="text-xs font-semibold opacity-75">Daily run rate</div><div className="headline text-2xl">$68k</div></div>
      </div>
      <ConnectedGroup size="sm" value={q} onChange={setQ} label="Quarter" options={(Object.keys(QUARTERS) as Q[]).map(k => ({ value: k, label: k }))} />
    </section>
  );
}
