'use client';

import { useEffect, useState } from 'react';
import { system } from '../../data/dashboard';
import { Icon, StatusPill, Switch, WavyLinear, useSnackbar } from '../ui';

export function SystemHealth() {
  const snack = useSnackbar();
  const [vals, setVals] = useState(() => system.map(s => s.value));
  useEffect(() => {
    const t = setInterval(() => setVals(vs => vs.map((v, i) => (i === 2 ? v : Math.min(0.95, Math.max(0.15, v + (Math.random() - 0.5) * 0.12))))), 3000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="card lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h2 className="headline text-2xl">System health</h2>
        <StatusPill status="ok">Normal</StatusPill>
      </div>
      <div className="flex flex-col gap-5">
        {system.map((s, i) => (
          <div key={s.label}>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-9 h-9 grid place-items-center rounded-sm bg-secondary-container text-on-secondary-container"><Icon name={s.icon} className="text-[20px]" /></span>
              <span className="font-semibold flex-1">{s.label}</span><span className="tabular-nums font-bold">{Math.round(vals[i] * 100)}%</span>
            </div>
            <WavyLinear value={vals[i]} delay={300} color={s.value > 0.8 ? 'var(--md-tertiary)' : 'var(--md-primary)'} label={`${s.label} usage`} />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-6 pt-5 border-t border-outline-variant">
        <div><div className="font-semibold" id="maint-lbl">Maintenance mode</div><div className="text-xs text-on-surface-variant">Pause storefront checkout</div></div>
        <Switch aria-labelledby="maint-lbl" onChange={e => snack(e.target.checked ? 'Maintenance mode on, checkout paused' : 'Storefront is live again')} />
      </div>
    </section>
  );
}
