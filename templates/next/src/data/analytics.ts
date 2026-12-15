// Deterministic pseudo-random analytics per range. Replace with your API.
import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';

export type AnalyticsRange = '7d' | '30d' | '90d' | '12m';
export interface AnKpi { label: string; value: number; unit: string; dec: number; delta: number; icon: string; shape: ShapeName; tone: Tone; inverse?: boolean }
export interface AnalyticsData {
  n: number; label: string; labels: string[]; scale: number;
  visitors: number[]; buyers: number[];
  kpis: AnKpi[];
  devices: { label: string; icon: string; value: number }[];
  funnel: { label: string; value: number }[];
  heat: number[][];
  pages: { path: string; views: number }[];
  countries: { name: string; value: number; shape: ShapeName; tone: Tone }[];
}

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const RANGES: Record<AnalyticsRange, { n: number; label: string; labels: string[]; scale: number }> = {
  '7d': { n: 7, label: 'last 7 days', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], scale: 1 },
  '30d': { n: 30, label: 'last 30 days', labels: Array.from({ length: 30 }, (_, i) => `Nov ${i + 16 > 30 ? i - 14 : i + 16}`), scale: 4.2 },
  '90d': { n: 13, label: 'last 90 days', labels: Array.from({ length: 13 }, (_, i) => `W${i + 1}`), scale: 12 },
  '12m': { n: 12, label: 'last 12 months', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], scale: 50 },
};

export function analyticsFor(range: AnalyticsRange): AnalyticsData {
  const R = RANGES[range], r = rng(range.length * 977 + R.n * 31);
  const visitors: number[] = [], buyers: number[] = [];
  let v = 4.2 * R.scale;
  for (let i = 0; i < R.n; i++) {
    v = Math.max(1.5 * R.scale, v + (r() - 0.42) * 1.4 * R.scale);
    visitors.push(+v.toFixed(1));
    buyers.push(+(v * (0.28 + r() * 0.12)).toFixed(1));
  }
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const tv = sum(visitors), tb = sum(buyers);
  return {
    ...R, visitors, buyers,
    kpis: [
      { label: 'Visitors', value: tv, unit: 'k', dec: 1, delta: +(r() * 18 - 3).toFixed(1), icon: 'visibility', shape: 'cookie9', tone: 'primary' },
      { label: 'Engaged', value: tb, unit: 'k', dec: 1, delta: +(r() * 14 - 2).toFixed(1), icon: 'touch_app', shape: 'flower8', tone: 'tertiary' },
      { label: 'Avg. session', value: 3 + r() * 2, unit: 'm', dec: 1, delta: +(r() * 10 - 4).toFixed(1), icon: 'timer', shape: 'clover4', tone: 'secondary' },
      { label: 'Bounce rate', value: 28 + r() * 12, unit: '%', dec: 1, delta: -(r() * 6).toFixed(1), icon: 'logout', shape: 'sunny', tone: 'primary', inverse: true },
    ],
    devices: [
      { label: 'Mobile', icon: 'smartphone', value: Math.round(52 + r() * 10) },
      { label: 'Desktop', icon: 'computer', value: Math.round(28 + r() * 8) },
      { label: 'Tablet', icon: 'tablet', value: Math.round(6 + r() * 5) },
      { label: 'Other', icon: 'devices_other', value: Math.round(1 + r() * 3) },
    ],
    funnel: (() => { let x = tv * 1000; return ['Visited store', 'Viewed product', 'Added to cart', 'Checkout', 'Purchased'].map((label, i) => { if (i) x *= 0.42 + r() * 0.3; return { label, value: Math.round(x) }; }); })(),
    heat: Array.from({ length: 7 }, (_, d) => Array.from({ length: 12 }, (_, h) => {
      const peak = Math.exp(-((h - 7) ** 2) / 10) + (d >= 5 ? 0.25 : 0);
      return Math.min(1, Math.max(0.04, peak * (0.6 + r() * 0.5)));
    })),
    pages: [
      { path: '/products/aurora-desk-lamp', views: Math.round(9800 * R.scale / 4 + r() * 900) },
      { path: '/collections/holiday', views: Math.round(7600 * R.scale / 4 + r() * 800) },
      { path: '/', views: Math.round(6900 * R.scale / 4 + r() * 700) },
      { path: '/products/petal-lounge-chair', views: Math.round(4100 * R.scale / 4 + r() * 600) },
      { path: '/blog/styling-small-spaces', views: Math.round(2600 * R.scale / 4 + r() * 500) },
    ].sort((a, b) => b.views - a.views),
    countries: ([
      { name: 'United States', value: 38, shape: 'cookie9', tone: 'primary' },
      { name: 'Germany', value: 17, shape: 'flower8', tone: 'tertiary' },
      { name: 'United Kingdom', value: 14, shape: 'clover4', tone: 'secondary' },
      { name: 'Japan', value: 11, shape: 'sunny', tone: 'primary' },
      { name: 'Brazil', value: 8, shape: 'pentagon', tone: 'tertiary' },
      { name: 'Other', value: 12, shape: 'squircle', tone: 'secondary' },
    ] as AnalyticsData['countries']).map(c => ({ ...c, value: Math.max(2, Math.round(c.value + (r() - 0.5) * 4)) })),
  };
}

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const HOURS = ['0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20', '22'];
