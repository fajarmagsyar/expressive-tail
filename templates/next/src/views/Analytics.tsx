'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { loadingIndicator } from 'expressivetail';
import { analyticsFor, type AnalyticsRange } from '../data/analytics';
import { PageHeader } from '../components/ui';
import { Countries, Devices, Funnel, Heatmap, KpiCard, TopPages, TrafficChart } from '../components/analytics/parts';
import { Segmented } from '../components/orders/Segmented';

const SWATCH = [0.08, 0.3, 0.55, 0.8, 1];

function Loader({ show }: { show: boolean }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => loadingIndicator(ref.current!), []);
  return (
    <div className="w-8 h-8 transition-opacity" style={{ opacity: show ? 1 : 0 }} role="status" aria-label="Loading">
      <svg viewBox="0 0 48 48" className="w-8 h-8" aria-hidden="true"><path ref={ref} fill="var(--md-primary)" /></svg>
    </div>
  );
}

export default function Analytics() {
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [pending, setPending] = useState<AnalyticsRange>('7d');
  const [loading, setLoading] = useState(false);
  const data = useMemo(() => analyticsFor(range), [range]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const choose = (r: AnalyticsRange) => {
    setPending(r);
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setRange(r); setLoading(false); }, 420);
  };

  const rate = ((data.funnel[4].value / data.funnel[0].value) * 100).toFixed(1);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
      <PageHeader title="Analytics" sub={<>How people find, browse and buy from your store · <span>{data.label}</span></>}
        actions={<>
          <Loader show={loading} />
          <Segmented check label="Date range" value={pending} onChange={choose}
            options={[{ value: '7d', label: '7D' }, { value: '30d', label: '30D' }, { value: '90d', label: '90D' }, { value: '12m', label: '12M' }]} />
        </>} />

      {data.kpis.map((k, i) => <KpiCard key={`${range}-${k.label}`} k={k} index={i} />)}

      <section className="card sm:col-span-2 lg:col-span-8 bg-surface-container-low p-5 sm:p-7 flex flex-col" aria-labelledby="anTrafficH">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 id="anTrafficH" className="headline text-2xl">Visitors &amp; engaged</h2><p className="text-sm text-on-surface-variant mt-1">Thousands of unique sessions</p></div>
          <div className="flex items-center gap-4 text-sm" aria-hidden="true">
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary" />Visitors</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-tertiary" />Engaged</span>
          </div>
        </div>
        <TrafficChart data={data} />
      </section>

      <section className="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-5 sm:p-7 flex flex-col" aria-labelledby="anDevH">
        <h2 id="anDevH" className="headline text-2xl">Devices</h2>
        <p className="text-sm text-on-surface-variant mt-1">Share of sessions</p>
        <Devices key={range} data={data} />
      </section>

      <section className="card sm:col-span-2 lg:col-span-7 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anFunH">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="anFunH" className="headline text-2xl">Conversion funnel</h2><span className="text-sm text-on-surface-variant">{rate}% overall conversion</span></div>
        <Funnel key={range} data={data} />
      </section>

      <section className="card sm:col-span-2 lg:col-span-5 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anHeatH">
        <h2 id="anHeatH" className="headline text-2xl">Busiest hours</h2>
        <p className="text-sm text-on-surface-variant mt-1">Orders by weekday and hour</p>
        <div className="mt-5 overflow-x-auto"><Heatmap key={range} data={data} /></div>
        <div className="flex items-center gap-2 mt-4 text-xs text-on-surface-variant" aria-hidden="true">
          <span>Quiet</span>
          {SWATCH.map(o => <span key={o} className="w-5 h-5 rounded-[6px]" style={{ background: `color-mix(in srgb, var(--md-primary) ${o * 100}%, var(--md-surface-container-highest))` }} />)}
          <span>Busy</span>
        </div>
      </section>

      <section className="card sm:col-span-2 lg:col-span-7 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anPagesH">
        <h2 id="anPagesH" className="headline text-2xl mb-5">Top pages</h2>
        <TopPages key={range} data={data} />
      </section>

      <section className="card sm:col-span-2 lg:col-span-5 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anCountryH">
        <h2 id="anCountryH" className="headline text-2xl mb-5">Top countries</h2>
        <Countries key={range} data={data} />
      </section>
    </div>
  );
}
