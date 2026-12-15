'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { smoothPath } from 'expressivetail';
import { revenue, type Range } from '../../data/dashboard';
import { cn } from '../../lib/cn';
import { ConnectedGroup, LoadingIndicator } from '../ui';

const RANGE_NAME: Record<Range, string> = { '7d': 'last 7 days', '30d': 'last 30 days', '90d': 'last 90 days', '1y': 'this year' };
const niceMax = (v: number) => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p / 0.5) * p * 0.5; };

export function RevenueChart() {
  const [range, setRange] = useState<Range>('1y');
  const [pending, setPending] = useState<Range>('1y');
  const [loading, setLoading] = useState(false);
  const [heights, setHeights] = useState<number[]>([]);
  const [tip, setTip] = useState<{ x: number; y: number; label: string; value: number; show: boolean }>({ x: 0, y: 0, label: '', value: 0, show: false });
  const area = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const line = useRef<SVGSVGElement>(null);

  const d = revenue[range];
  const n = d.values.length;
  const max = niceMax(Math.max(...d.values, ...d.target) * 1.08);
  const best = d.values.indexOf(Math.max(...d.values));
  const total = d.values.reduce((a, b) => a + b, 0);

  const drawTarget = useCallback(() => {
    const svg = line.current, a = area.current, b = bars.current;
    if (!svg || !a || !b) return;
    const W = a.clientWidth, H = b.clientHeight, ar = a.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pts = [...b.children].map((el, i) => {
      const r = el.getBoundingClientRect();
      return [r.left - ar.left + r.width / 2, H - (d.target[i] / max) * H] as [number, number];
    });
    svg.innerHTML = `<path d="${smoothPath(pts)}" fill="none" stroke="var(--md-tertiary)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7" pathLength="${pts.length * 40}"/>`
      + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--md-tertiary)"/>`).join('');
    svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 200, fill: 'backwards' });
  }, [d, max]);

  // grow bars: new bar sets mount at 0, then spring up; same-size sets transition directly
  useEffect(() => {
    let r1 = 0, r2 = 0;
    const target = d.values.map(v => (v / max) * 100);
    r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setHeights(target)); });
    const t = setTimeout(drawTarget, 120);
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); clearTimeout(t); };
  }, [d, max, drawTarget]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(t); t = setTimeout(drawTarget, 120); };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); clearTimeout(t); };
  }, [drawTarget]);

  const choose = (r: Range) => {
    setPending(r);
    setLoading(true);
    setTimeout(() => { setRange(r); setLoading(false); }, 420);
  };

  const hover = (i: number, el: HTMLElement) => {
    const ar = area.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    setTip({ x: r.left - ar.left + r.width / 2, y: r.top - ar.top, label: d.labels[i], value: d.values[i], show: true });
  };

  const h = (i: number) => (heights.length === n ? heights[i] : 0);

  return (
    <section className="card sm:col-span-2 lg:col-span-8 bg-surface-container-low p-7 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="headline text-2xl">Revenue</h2>
          <div className="text-sm text-on-surface-variant mt-1"><span className="font-semibold text-on-surface">${Math.round(total).toLocaleString('en-US')}k</span> · <span>{RANGE_NAME[range]}</span></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 transition-opacity" style={{ opacity: loading ? 1 : 0 }}><LoadingIndicator className="w-8 h-8" /></div>
          <ConnectedGroup value={pending} onChange={choose} label="Range"
            options={[{ value: '7d', label: '7D' }, { value: '30d', label: '30D' }, { value: '90d', label: '90D' }, { value: '1y', label: '1Y' }]} />
        </div>
      </div>
      <div className="flex items-center gap-5 mt-5 text-sm">
        <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary" />Revenue</span>
        <span className="flex items-center gap-2"><span className="w-5 h-[3px] rounded-full bg-tertiary" />Target</span>
      </div>
      <div className="relative mt-4 flex-1 min-h-[280px] grid grid-cols-[40px_1fr] gap-x-2">
        <div className="relative text-xs text-on-surface-variant">
          {[0, 1, 2, 3].map(i => <span key={i} className="absolute right-0 translate-y-1/2" style={{ bottom: `calc(28px + (100% - 28px) * ${i / 3})` }}>${Math.round((max * i) / 3)}k</span>)}
        </div>
        <div className="relative" ref={area}>
          <div className="absolute inset-0 bottom-7 pointer-events-none">
            {[0, 1, 2, 3].map(i => <div key={i} className="absolute inset-x-0 border-t border-dashed border-outline-variant" style={{ bottom: `${(i / 3) * 100}%` }} />)}
          </div>
          <div key={n} ref={bars} className="absolute inset-x-0 top-0 bottom-7 flex items-end gap-[6px] sm:gap-2" onPointerLeave={() => setTip(t => ({ ...t, show: false }))}>
            {d.values.map((_, i) => (
              <button key={i} type="button" aria-label={`${d.labels[i]}: $${d.values[i]}k`}
                className={cn('bar flex-1 max-w-[56px] mx-auto h-0 rounded-full spring focus-ring', i === best ? 'bg-primary' : 'bg-secondary-container hover:bg-primary/70')}
                style={{ height: `${h(i)}%`, transitionDelay: `${i * 22}ms` }}
                onPointerOver={e => hover(i, e.currentTarget)} onFocus={e => hover(i, e.currentTarget)} />
            ))}
          </div>
          <svg ref={line} className="absolute inset-x-0 top-0 bottom-7 w-full h-[calc(100%-28px)] pointer-events-none overflow-visible" preserveAspectRatio="none" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 h-6 flex gap-[6px] sm:gap-2 text-xs text-on-surface-variant">
            {d.labels.map((l, i) => <span key={i} className="flex-1 max-w-[56px] mx-auto text-center truncate">{l}</span>)}
          </div>
          <div className={cn('tooltip', tip.show && 'show')} style={{ left: tip.x, top: tip.y }}>{tip.label} · <b>${tip.value}k</b></div>
        </div>
      </div>
    </section>
  );
}
