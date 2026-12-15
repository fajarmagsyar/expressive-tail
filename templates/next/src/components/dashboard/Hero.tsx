'use client';

import { useEffect, useRef, useState } from 'react';
import type { ShapeName } from 'expressivetail';
import { useMounted } from '../../lib/hooks';
import { Button, Icon, MorphPath, useSnackbar } from '../ui';

const SETS: ShapeName[][] = [['flower8', 'cookie12', 'softBurst'], ['cookie9', 'clover4', 'sunny'], ['burst12', 'pentagon', 'cookie6'], ['clover8', 'cookie4', 'gem']];
const GEO = [{ cx: 230, cy: 170, r: 165 }, { cx: 95, cy: 300, r: 85 }, { cx: 330, cy: 345, r: 52 }];
const FILLS = ['var(--md-primary)', 'var(--md-tertiary)', 'var(--md-on-primary-container)'];
const SPINS = ['spin-slow', 'spin-rev', 'spin-slow'];

export function Hero({ name = 'Rae', onNewReport }: { name?: string; onNewReport: () => void }) {
  const snack = useSnackbar();
  const mounted = useMounted();
  const [k, setK] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const start = () => { clearInterval(timer.current); timer.current = setInterval(() => setK(x => (x + 1) % SETS.length), 4200); };
  useEffect(() => { start(); return () => clearInterval(timer.current); }, []);

  // time/locale dependent → only after mount (avoids SSR hydration mismatches)
  const now = new Date();
  const h = now.getHours();
  const greeting = !mounted ? 'Hello' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const today = mounted ? now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : ' ';

  return (
    <section className="card sm:col-span-2 lg:col-span-8 bg-primary-container text-on-primary-container relative overflow-hidden p-8 sm:p-10 min-h-[380px] grid md:grid-cols-[1.4fr_1fr] gap-6">
      <div className="relative z-10 flex flex-col justify-between gap-8">
        <div>
          <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-on-primary-container/10 text-sm font-semibold">
            <Icon name="calendar_today" filled className="text-[18px]" /><span>{today}</span>
          </span>
          <h1 className="display mt-5 outline-none" tabIndex={-1} data-page-title style={{ fontSize: 'clamp(44px, 5.4vw, 84px)' }}>{greeting},<br />{name}.</h1>
          <p className="mt-5 max-w-md text-lg opacity-80">Revenue is up <b>12.4%</b> this week. <b>6 orders</b> need your attention before the holiday cut-off.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" icon="auto_awesome" iconFilled onClick={onNewReport}>New report</Button>
          <Button size="md" variant="tonal" icon="download" onClick={() => snack('Exporting CSV…')}>Export</Button>
        </div>
      </div>
      <div className="relative hidden sm:block min-h-[240px] cursor-pointer" aria-hidden="true" title="Click me" onClick={() => { setK(x => (x + 1) % SETS.length); start(); }}>
        <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full overflow-visible">
          {GEO.map((g, i) => (
            <g key={i} className={SPINS[i]}><MorphPath shape={SETS[k][i]} {...g} fill={FILLS[i]} delay={i * 90} /></g>
          ))}
        </svg>
        <div className="absolute grid place-items-center text-on-primary" style={{ left: '57.5%', top: '42.5%', translate: '-50% -50%' }}>
          <div className="display text-[56px] leading-none">+12%</div>
          <div className="text-sm font-semibold opacity-80 mt-1">vs last week</div>
        </div>
      </div>
    </section>
  );
}
