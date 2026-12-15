'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { shapePath, smoothPath, SPRING_SLOW, tween, wavyLinear } from 'expressivetail';
import { DAYS, HOURS, type AnalyticsData, type AnKpi } from '../../data/analytics';
import { useCountUp, useEnter } from '../../lib/hooks';
import { enter } from '../../lib/motion';
import { cn } from '../../lib/cn';
import { Icon, TONE } from '../ui';
import { useGrow } from '../orders/util';

const slow = (delay: number, width: string): CSSProperties => ({ width, transitionDuration: 'var(--sd-slow)', transitionDelay: `${delay}ms` });
const num = (v: number) => v.toLocaleString('en-US');

/* ── KPI card: enters and counts up from 0 on every (re)mount ── */
export function KpiCard({ k, index }: { k: AnKpi; index: number }) {
  const ref = useEnter<HTMLElement>(index);
  const shown = useCountUp(k.value);
  const good = k.inverse ? k.delta <= 0 : k.delta >= 0;
  return (
    <section ref={ref} className={cn('card lg:col-span-3 bg-surface-container-low p-5 flex items-center gap-4 @container', index === 0 && 'bg-primary-container! text-on-primary-container')} aria-label={k.label}>
      <span className="relative w-14 h-14 grid place-items-center flex-none" aria-hidden="true">
        <svg viewBox="0 0 48 48" className="absolute inset-0 w-14 h-14 hover-twist"><path d={shapePath(k.shape)} fill={TONE[k.tone].strong} /></svg>
        <Icon name={k.icon} filled className="relative text-[24px]" style={{ color: `var(--md-on-${k.tone})` }} />
      </span>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold opacity-80 truncate">{k.label}</h2>
        <div className="display text-[clamp(26px,14cqi,36px)] tabular-nums whitespace-nowrap">{shown.toFixed(k.dec)}{k.unit}</div>
        <div className={cn('text-xs font-semibold mt-1', good ? 'text-primary' : 'text-error')}>
          <Icon name={k.delta >= 0 ? 'arrow_upward' : 'arrow_downward'} className="text-[16px] align-[-3px]" /><span className="sr-only">{k.delta >= 0 ? 'up' : 'down'}</span>{Math.abs(k.delta)}% vs previous
        </div>
      </div>
    </section>
  );
}

/* ── area chart with crosshair, tooltip, keyboard walk and an sr-only table ── */
export function TrafficChart({ data }: { data: AnalyticsData }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ W: 0, H: 0 });
  const [reveal, setReveal] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [live, setLive] = useState('');
  const ki = useRef(-1);

  useLayoutEffect(() => {
    const measure = () => wrap.current && setSize({ W: wrap.current.clientWidth, H: wrap.current.clientHeight });
    measure();
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(t); t = setTimeout(measure, 120); };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); clearTimeout(t); };
  }, []);
  // left-to-right reveal whenever the data changes
  useEffect(() => { setReveal(0); return tween(0, 1, setReveal, SPRING_SLOW); }, [data]);

  const { W, H } = size, pad = 8, n = data.visitors.length;
  const peak = Math.max(...data.visitors), max = peak * 1.15;
  const X = (i: number) => pad + (i / (n - 1)) * (W - pad * 2);
  const Y = (v: number) => H - (v / max) * (H - 10);
  const a = data.visitors.map((v, i) => [X(i), Y(v)] as [number, number]);
  const b = data.buyers.map((v, i) => [X(i), Y(v)] as [number, number]);
  const area = (p: [number, number][]) => `${smoothPath(p)} L${p[p.length - 1][0]},${H} L${p[0][0]},${H} Z`;
  const step = Math.ceil(n / 8);

  const idxAt = (clientX: number) => {
    const x = clientX - wrap.current!.getBoundingClientRect().left;
    let best = 0, d = Infinity;
    a.forEach((p, i) => { const dd = Math.abs(p[0] - x); if (dd < d) { d = dd; best = i; } });
    return best;
  };
  const onKey = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const i = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : Math.max(0, Math.min(n - 1, ki.current + (e.key === 'ArrowRight' ? 1 : -1)));
    ki.current = i;
    setHover(i);
    setLive(`${data.labels[i]}: ${data.visitors[i]} thousand visitors, ${data.buyers[i]} thousand engaged`);
  };
  const h = hover !== null && hover < n && W ? hover : null;

  return (
    <>
      <div ref={wrap} className="relative mt-5 h-[300px]" tabIndex={0} aria-describedby="anTable" aria-label="Chart: use left and right arrow keys to read values"
        onPointerMove={e => W && setHover(idxAt(e.clientX))} onPointerLeave={() => setHover(null)} onKeyDown={onKey} onBlur={() => { setHover(null); ki.current = -1; }}>
        <svg className="absolute inset-0 w-full h-full overflow-visible" role="img" viewBox={W ? `0 0 ${W} ${H}` : undefined}
          aria-label={`Area chart, ${data.label}. Visitors peak at ${peak}k. Full values in the table below.`}>
          {W > 0 && <>
            <defs>
              <linearGradient id="anGA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--md-primary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--md-primary)" stopOpacity="0" /></linearGradient>
              <linearGradient id="anGB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--md-tertiary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--md-tertiary)" stopOpacity="0" /></linearGradient>
              <clipPath id="anReveal"><rect x="0" y="0" width={Math.max(0, reveal * W)} height={H} /></clipPath>
            </defs>
            {[0.25, 0.5, 0.75, 1].map(f => <line key={f} x1="0" x2={W} y1={H - f * (H - 10)} y2={H - f * (H - 10)} stroke="var(--md-outline-variant)" strokeDasharray="3 6" />)}
            <g clipPath="url(#anReveal)">
              <path d={area(a)} fill="url(#anGA)" />
              <path d={area(b)} fill="url(#anGB)" />
              <path d={smoothPath(a)} fill="none" stroke="var(--md-primary)" strokeWidth="4" strokeLinecap="round" />
              <path d={smoothPath(b)} fill="none" stroke="var(--md-tertiary)" strokeWidth="4" strokeLinecap="round" />
            </g>
            <line x1={h !== null ? a[h][0] : 0} x2={h !== null ? a[h][0] : 0} y1="0" y2={H} stroke="var(--md-on-surface-variant)" strokeWidth="1.5" strokeDasharray="4 4" opacity={h !== null ? 0.6 : 0} />
            <circle r="7" cx={h !== null ? a[h][0] : 0} cy={h !== null ? a[h][1] : 0} fill="var(--md-primary)" stroke="var(--md-surface-container-low)" strokeWidth="3" opacity={h !== null ? 1 : 0} />
            <circle r="7" cx={h !== null ? b[h][0] : 0} cy={h !== null ? b[h][1] : 0} fill="var(--md-tertiary)" stroke="var(--md-surface-container-low)" strokeWidth="3" opacity={h !== null ? 1 : 0} />
          </>}
        </svg>
        <div className={cn('tooltip', h !== null && 'show')} style={h !== null ? { left: a[h][0], top: a[h][1] } : undefined}>
          {h !== null && <>{data.labels[h]} · <b>{data.visitors[h]}k</b> visitors · <b>{data.buyers[h]}k</b> engaged</>}
        </div>
        <div className="sr-only" aria-live="polite">{live}</div>
      </div>
      <div className="flex justify-between text-xs text-on-surface-variant mt-2 px-1" aria-hidden="true">
        {data.labels.map((l, i) => (i % step === 0 || i === n - 1) ? <span key={i}>{l}</span> : null)}
      </div>
      <table className="sr-only" id="anTable">
        <caption>Visitors and engaged sessions by period</caption>
        <thead><tr><th scope="col">Period</th><th scope="col">Visitors (k)</th><th scope="col">Engaged (k)</th></tr></thead>
        <tbody>{data.labels.map((l, i) => <tr key={i}><th scope="row">{l}</th><td>{data.visitors[i]}</td><td>{data.buyers[i]}</td></tr>)}</tbody>
      </table>
    </>
  );
}

/* ── devices: bars grow from 0 ── */
export function Devices({ data }: { data: AnalyticsData }) {
  const grown = useGrow();
  const tones = ['primary', 'tertiary', 'secondary', 'secondary'] as const;
  return (
    <div className="flex flex-col gap-4 mt-6 flex-1 justify-center">
      {data.devices.map((d, i) => (
        <div key={d.label}>
          <div className="flex items-center gap-2 mb-2 text-sm"><Icon name={d.icon} className="text-[20px] text-on-surface-variant" /><span className="font-semibold flex-1" id={`anDev${i}`}>{d.label}</span><span className="font-bold tabular-nums">{d.value}%</span></div>
          <div className="h-4 rounded-full bg-surface-container-highest overflow-hidden" role="progressbar" aria-labelledby={`anDev${i}`} aria-valuenow={d.value} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full spring" style={{ ...slow(i * 60, grown ? `${d.value}%` : '0%'), background: TONE[tones[i]].strong }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── funnel ── */
export function Funnel({ data }: { data: AnalyticsData }) {
  const grown = useGrow();
  const top = data.funnel[0].value, tones = ['primary', 'primary', 'tertiary', 'tertiary', 'secondary'] as const;
  return (
    <ol className="flex flex-col items-center gap-2 mt-6">
      {data.funnel.map((f, i) => {
        const w = 34 + (f.value / top) * 66;
        const drop = i ? Math.round((1 - f.value / data.funnel[i - 1].value) * 100) : 0;
        const strong = i < 2, t = tones[i];
        return (
          <li key={f.label} className="w-full flex flex-col items-center">
            {i > 0 && <div className="text-xs font-semibold text-on-surface-variant py-0.5" aria-hidden="true"><Icon name="south" className="text-[14px] align-[-2px]" /> −{drop}%</div>}
            <div className="funnel-step spring h-14 rounded-full flex items-center justify-between gap-3 px-5 min-w-0 @container"
              style={{ ...slow(i * 70, grown ? `${w}%` : '0%'), background: strong ? TONE[t].strong : TONE[t].fill, color: strong ? `var(--md-on-${t})` : TONE[t].ink }}>
              <span className="font-semibold truncate text-sm">{f.label}</span>
              <span className="font-bold tabular-nums whitespace-nowrap">{num(f.value)}</span>
            </div>
            <span className="sr-only">{i ? `, ${drop}% drop-off from previous step` : ''}</span>
          </li>
        );
      })}
    </ol>
  );
}

/* ── heatmap ── */
export function Heatmap({ data }: { data: AnalyticsData }) {
  const body = useRef<HTMLTableSectionElement>(null);
  useEffect(() => { body.current?.querySelectorAll('.heat-cell').forEach((c, i) => enter(c, Math.floor(i / 12), { opacity: 0, scale: 0.3 })); }, []);
  return (
    <table className="w-full border-separate" style={{ borderSpacing: 4 }}>
      <caption className="sr-only">Order intensity by weekday (rows) and hour (columns), 0 to 100</caption>
      <thead><tr><td />{HOURS.map(h => <th key={h} scope="col" className="text-[11px] font-medium text-on-surface-variant pb-1">{h}</th>)}</tr></thead>
      <tbody ref={body}>
        {data.heat.map((row, d) => (
          <tr key={d}>
            <th scope="row" className="text-xs font-semibold text-on-surface-variant pr-1 text-left">{DAYS[d]}</th>
            {row.map((v, h) => {
              const pct = Math.round(v * 100);
              return (
                <td key={h} className="p-0">
                  <div className="heat-cell aspect-square min-w-[14px] rounded-[30%] spring hover:scale-110" tabIndex={-1} data-tip={`${DAYS[d]} ${HOURS[h]}:00 · ${pct}`}
                    style={{ background: `color-mix(in srgb, var(--md-primary) ${pct}%, var(--md-surface-container-highest))`, transitionDelay: `${(d * 12 + h) * 6}ms` }}>
                    <span className="sr-only">{pct}</span>
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── top pages with wavy bars ── */
function PageWave({ value, index, labelledBy }: { value: number; index: number; labelledBy: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const w = wavyLinear(ref.current!, { value: 0, amplitude: 2, wavelength: 26, color: index === 0 ? 'var(--md-tertiary)' : 'var(--md-primary)' });
    const t = setTimeout(() => w.set(value), 150 + index * 80);
    return () => { clearTimeout(t); w.destroy(); };
  }, [value, index]);
  return <svg ref={ref} className="w-full h-4 block mt-1" role="progressbar" aria-labelledby={labelledBy} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} />;
}
export function TopPages({ data }: { data: AnalyticsData }) {
  const top = Math.max(...data.pages.map(p => p.views));
  return (
    <ol className="xlist">
      {data.pages.map((p, i) => (
        <li key={p.path} className="flex items-center gap-4 px-4 py-3 bg-surface-container-lowest">
          <span className="display text-2xl w-7 text-primary" aria-hidden="true">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-3"><span className="font-medium truncate" id={`anPg${i}`}>{p.path}</span><span className="font-bold tabular-nums text-sm whitespace-nowrap">{num(p.views)}<span className="sr-only"> views</span></span></div>
            <PageWave value={p.views / top} index={i} labelledBy={`anPg${i}`} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── countries ── */
export function Countries({ data }: { data: AnalyticsData }) {
  const grown = useGrow();
  const top = Math.max(...data.countries.map(c => c.value));
  return (
    <ul className="flex flex-col gap-3">
      {data.countries.map(c => (
        <li key={c.name} className="flex items-center gap-3">
          <svg viewBox="0 0 48 48" className="w-9 h-9 flex-none hover-twist" aria-hidden="true"><path d={shapePath(c.shape)} fill={TONE[c.tone].strong} /></svg>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between gap-2 text-sm"><span className="font-semibold truncate">{c.name}</span><span className="font-bold tabular-nums">{c.value}%</span></div>
            <div className="h-2 mt-1.5 rounded-full bg-surface-container-highest overflow-hidden" aria-hidden="true">
              <div className="h-full rounded-full spring" style={{ ...slow(0, grown ? `${(c.value / top) * 100}%` : '0'), background: TONE[c.tone].strong }} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
