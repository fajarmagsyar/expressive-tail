'use client';

import { shapePath } from 'expressivetail';
import { calendars, ymd, type CalEvent } from '../../data/calendar';
import { TONE } from './tone';

export { ymd };
export const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DOW_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Week grid: first hour, last hour, px per hour. */
export const H0 = 7, H1 = 21, HH = 52;

export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const dow = (d: Date) => (d.getDay() + 6) % 7;
export const startOfWeek = (d: Date) => addDays(d, -dow(d));
export const fmtLong = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const monthLabel = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const cal = (id: string) => calendars.find(c => c.id === id)!;
export const toneOf = (e: CalEvent) => TONE[cal(e.cal).tone];
export const timeLabel = (e: CalEvent) => (e.allDay ? 'All day' : `${e.start}–${e.end}`);
export const pillStyle = (e: CalEvent) => ({ background: toneOf(e).fill, color: toneOf(e).ink });
export const sortDay = (a: CalEvent, b: CalEvent) => (a.allDay ? -1 : b.allDay ? 1 : toMin(a.start!) - toMin(b.start!));

const COOKIE = shapePath('cookie9');
/** The spinning-cookie "today" marker drawn behind a date number. */
export function Cookie({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 48 48" className={`absolute inset-0 w-full h-full ${className}`} aria-hidden="true"><path d={COOKIE} fill="var(--md-primary)" /></svg>;
}
