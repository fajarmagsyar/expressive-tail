'use client';

import type { CSSProperties, Ref } from 'react';
import type { CalEvent } from '../../data/calendar';
import { cn } from '../../lib/cn';
import { addDays, Cookie, DOW, fmtLong, H0, H1, HH, pillStyle, startOfWeek, timeLabel, toMin, toneOf, ymd } from './dates';

export interface WeekViewProps {
  cursor: Date;
  today: string;
  selected: string;
  /** Minutes since midnight, for the now-line. */
  nowMin: number;
  onDay: (key: string) => CalEvent[];
  onSelectDay: (key: string) => void;
  onSlotCreate: (key: string, hour: number) => void;
  onOpenEvent: (id: string) => void;
  scrollRef: Ref<HTMLDivElement>;
}

/** Simple lane layout so overlapping events sit side by side. */
function lanes(list: CalEvent[]) {
  const ends: number[] = [];
  const lane = new Map<string, number>();
  list.forEach(e => {
    let l = ends.findIndex(end => end <= toMin(e.start!));
    if (l < 0) { l = ends.length; ends.push(0); }
    ends[l] = toMin(e.end!);
    lane.set(e.id, l);
  });
  return { lane, n: Math.max(1, ends.length) };
}

/** 7-day time grid with sticky day header, all-day row and a live now-line. */
export function WeekView({ cursor, today, selected, nowMin, onDay, onSelectDay, onSlotCreate, onOpenEvent, scrollRef }: WeekViewProps) {
  const s = startOfWeek(cursor);
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(s, i));
  const hours = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);
  return (
    <div ref={scrollRef} className="week" role="grid" aria-label={`Week of ${days[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`}>
      <div className="whead" role="row">
        <div aria-hidden="true" />
        {days.map((d, i) => {
          const key = ymd(d);
          return (
            <button key={key} type="button" className={cn('wday', key === today && 'today', key === selected && 'sel')} data-day={key} role="columnheader" aria-label={fmtLong(d)} onClick={() => onSelectDay(key)}>
              <span className="text-xs font-semibold text-on-surface-variant">{DOW[i]}</span>
              <span className="wnum">{key === today && <Cookie />}<span className="relative">{d.getDate()}</span></span>
            </button>
          );
        })}
      </div>
      <div className="wallday" role="row">
        <div className="text-[11px] text-on-surface-variant text-right pr-2 pt-1">all-day</div>
        {days.map(d => (
          <div key={ymd(d)} className="flex flex-col gap-0.5 p-0.5" role="gridcell">
            {onDay(ymd(d)).filter(e => e.allDay).map(e => <button key={e.id} type="button" className="evt sl" data-evt={e.id} style={pillStyle(e)} onClick={() => onOpenEvent(e.id)}>{e.title}</button>)}
          </div>
        ))}
      </div>
      <div className="wbody" style={{ height: (H1 - H0) * HH }}>
        <div className="whours" aria-hidden="true">{hours.map(h => <span key={h} style={{ top: (h - H0) * HH }}>{String(h).padStart(2, '0')}:00</span>)}</div>
        <div className="wgrid" role="row" style={{ backgroundSize: `100% ${HH}px` }}>
          {days.map(d => {
            const key = ymd(d), list = onDay(key).filter(e => !e.allDay), { lane, n } = lanes(list);
            return (
              <div key={key} className={cn('wcol', key === today && 'is-today')} data-date={key} role="gridcell" aria-label={fmtLong(d)}
                onClick={e => {
                  if ((e.target as Element).closest('button')) return;
                  const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
                  onSlotCreate(key, Math.min(H1 - 1, H0 + Math.floor(y / HH)));
                }}>
                {list.map(e => {
                  const top = ((Math.max(toMin(e.start!), H0 * 60) - H0 * 60) / 60) * HH;
                  const h = Math.max(22, ((toMin(e.end!) - toMin(e.start!)) / 60) * HH - 3);
                  const l = lane.get(e.id) ?? 0;
                  const style = { top, height: h, left: `calc(${(l / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)`, ...pillStyle(e), '--bar': toneOf(e).strong } as CSSProperties;
                  return (
                    <button key={e.id} type="button" className="wevt sl spring" data-evt={e.id} style={style} aria-label={`${e.title}, ${timeLabel(e)}`} onClick={() => onOpenEvent(e.id)}>
                      <span className="font-semibold block truncate">{e.title}</span>
                      {h > 36 && <span className="block text-[11px] opacity-80">{timeLabel(e)}</span>}
                    </button>
                  );
                })}
                {key === today && nowMin >= H0 * 60 && nowMin <= H1 * 60 && <div className="nowline" style={{ top: ((nowMin - H0 * 60) / 60) * HH }} aria-label="Current time" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
