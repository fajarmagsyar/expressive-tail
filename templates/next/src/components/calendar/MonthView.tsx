'use client';

import type { CalEvent } from '../../data/calendar';
import { cn } from '../../lib/cn';
import { Button } from '../ui';
import { AgendaRow } from './AgendaRow';
import { addDays, Cookie, DOW, DOW_LONG, fmtLong, monthLabel, parse, pillStyle, startOfWeek, timeLabel, toneOf, ymd } from './dates';

export interface MonthViewProps {
  cursor: Date;
  today: string;
  selected: string;
  onDay: (key: string) => CalEvent[];
  onSelectDay: (key: string) => void;
  onCellCreate: (key: string) => void;
  onMore: (key: string) => void;
  onOpenEvent: (id: string) => void;
  onCreateOn: (key: string) => void;
}

/** 6-week month grid (pills on wide screens, dots on phones) + the selected day's agenda below. */
export function MonthView({ cursor, today, selected, onDay, onSelectDay, onCellCreate, onMore, onOpenEvent, onCreateOn }: MonthViewProps) {
  const start = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
  const sel = parse(selected), selList = onDay(selected);
  return (
    <>
      <div role="grid" aria-label={monthLabel(cursor)} className="month">
        <div role="row" className="mrow mhead">{DOW.map((d, i) => <div key={d} role="columnheader" aria-label={DOW_LONG[i]}>{d}</div>)}</div>
        {[0, 1, 2, 3, 4, 5].map(w => (
          <div role="row" className="mrow" key={w}>
            {[0, 1, 2, 3, 4, 5, 6].map(i => {
              const d = addDays(start, w * 7 + i), key = ymd(d), list = onDay(key);
              const out = d.getMonth() !== cursor.getMonth(), isToday = key === today, isSel = key === selected;
              const shown = list.slice(0, 3), more = list.length - shown.length;
              return (
                <div key={key} role="gridcell" className={cn('mcell', out && 'out', isSel && 'sel')} data-date={key} aria-selected={isSel}
                  onClick={e => { if (!(e.target as Element).closest('button')) onCellCreate(key); }}>
                  <button type="button" className={cn('dnum', isToday && 'today')} data-day={key} tabIndex={isSel ? 0 : -1} onClick={() => onSelectDay(key)}
                    aria-label={`${fmtLong(d)}${isToday ? ', today' : ''}, ${list.length ? list.length + ' event' + (list.length > 1 ? 's' : '') : 'no events'}`}>
                    {isToday && <Cookie className="spin-slow" />}<span className="relative">{d.getDate()}</span>
                  </button>
                  <div className="evts">
                    {shown.map(e => (
                      <button key={e.id} type="button" className="evt sl" data-evt={e.id} style={pillStyle(e)} aria-label={`${e.title}, ${timeLabel(e)}`} onClick={() => onOpenEvent(e.id)}>
                        <span className="evt-t">{e.allDay ? '' : e.start + ' '}</span>{e.title}
                      </button>
                    ))}
                    {more > 0 && <button type="button" className="more sl" aria-label={`${more} more events on ${fmtLong(d)}`} onClick={() => onMore(key)}>+{more} more</button>}
                  </div>
                  <div className="dots" aria-hidden="true">{list.slice(0, 4).map(e => <i key={e.id} style={{ background: toneOf(e).strong }} />)}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <section className="mt-5" aria-live="polite">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="headline text-xl">{selected === today ? 'Today · ' : ''}{sel.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
          <Button variant="tonal" icon="add" className="flex-none" onClick={() => onCreateOn(selected)}>Add event</Button>
        </div>
        {selList.length
          ? <ul className="xlist">{selList.map(e => <AgendaRow key={e.id} e={e} onOpen={onOpenEvent} />)}</ul>
          : <p className="text-on-surface-variant px-2 py-4">Nothing planned. Enjoy the free time 🌸</p>}
      </section>
    </>
  );
}
