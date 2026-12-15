// Calendars and sample events, generated relative to today so the page always looks alive.
import type { Tone4 } from '../components/calendar/tone';

export type CalId = 'work' | 'team' | 'personal' | 'launch';
export interface CalendarDef { id: CalId; name: string; tone: Tone4 }
export interface CalEvent {
  id: string;
  title: string;
  /** yyyy-mm-dd */
  date: string;
  start: string | null;
  end: string | null;
  cal: CalId;
  allDay: boolean;
  note: string;
}

export const calendars: CalendarDef[] = [
  { id: 'work', name: 'Work', tone: 'primary' },
  { id: 'team', name: 'Team', tone: 'secondary' },
  { id: 'personal', name: 'Personal', tone: 'tertiary' },
  { id: 'launch', name: 'Launches', tone: 'error' },
];

const seed: [number, string, string | null, string | null, CalId][] = [
  [0, 'Standup', '09:30', '09:45', 'team'], [0, 'Team lunch', '12:30', '13:30', 'team'], [0, 'Design review', '14:00', '15:00', 'work'],
  [1, 'Standup', '09:30', '09:45', 'team'], [1, 'Ship holiday page', '10:00', '11:00', 'launch'], [1, 'Gym', '18:00', '19:00', 'personal'],
  [2, 'Copy review', '10:00', '10:45', 'work'], [2, 'Ads sync', '11:00', '11:30', 'work'], [2, 'Interview: designer', '14:00', '15:00', 'work'], [2, 'Yoga', '07:30', '08:30', 'personal'],
  [3, 'Dentist', '11:00', '12:00', 'personal'], [4, 'Focus time', '13:00', '16:00', 'work'], [5, 'Quarterly planning', null, null, 'work'],
  [7, 'Winter sale launch', '09:00', '10:00', 'launch'], [8, 'Supplier call', '15:00', '16:00', 'work'], [10, 'Mira’s birthday', null, null, 'personal'],
  [12, 'Inventory count', '08:00', '12:00', 'team'], [14, 'Holiday party', '18:00', '21:00', 'team'], [16, 'Year-end review', '10:00', '12:00', 'work'],
  [-1, 'Standup', '09:30', '09:45', 'team'], [-1, 'Pricing workshop', '13:00', '15:30', 'work'], [-2, '1:1 with Kai', '16:00', '16:30', 'work'],
  [-3, 'Gym', '18:00', '19:00', 'personal'], [-5, 'Lookbook photoshoot', '09:00', '13:00', 'team'], [-8, 'Board meeting', '10:00', '12:00', 'work'],
  [-10, 'Black Friday recap', '11:00', '12:00', 'launch'], [-12, 'Retro', '15:00', '16:00', 'team'], [-15, 'Brand offsite', null, null, 'team'],
];

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Sample events around `today` (pass a client-side date — never call during server render). */
export function sampleEvents(today: Date): CalEvent[] {
  const t = new Date(today); t.setHours(0, 0, 0, 0);
  return seed.map(([o, title, start, end, cal], i) => {
    const d = new Date(t); d.setDate(t.getDate() + o);
    return { id: 'e' + i, title, date: ymd(d), start, end, cal, allDay: !start, note: '' };
  });
}
