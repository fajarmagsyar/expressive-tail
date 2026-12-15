'use client';

import { cn } from '../../lib/cn';
import { IconButton } from '../ui';
import { addDays, Cookie, DOW, DOW_LONG, fmtLong, monthLabel, startOfWeek, ymd } from './dates';

export interface MiniMonthProps {
  cursor: Date;
  today: string;
  selected: string;
  /** Dates (yyyy-mm-dd) that have visible events. */
  has: Set<string>;
  onStep: (dir: number) => void;
  onSelect: (key: string) => void;
}

/** Sidebar mini month: dot under days with events, cookie for today. */
export function MiniMonth({ cursor, today, selected, has, onStep, onSelect }: MiniMonthProps) {
  const start = startOfWeek(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
  return (
    <section className="card bg-surface-container-low p-5" aria-labelledby="miniTitle">
      <div className="flex items-center justify-between mb-3">
        <h2 className="headline text-lg" id="miniTitle">{monthLabel(cursor)}</h2>
        <div className="flex">
          <IconButton icon="chevron_left" label="Previous month" data-tip="Previous month" onClick={() => onStep(-1)} />
          <IconButton icon="chevron_right" label="Next month" data-tip="Next month" onClick={() => onStep(1)} />
        </div>
      </div>
      <div role="grid" aria-labelledby="miniTitle">
        <div role="row" className="grid grid-cols-7 text-center text-[11px] font-semibold text-on-surface-variant mb-1">
          {DOW.map((d, i) => <span key={d} role="columnheader" aria-label={DOW_LONG[i]}>{d[0]}</span>)}
        </div>
        {[0, 1, 2, 3, 4, 5].map(w => (
          <div role="row" className="grid grid-cols-7" key={w}>
            {[0, 1, 2, 3, 4, 5, 6].map(i => {
              const d = addDays(start, w * 7 + i), key = ymd(d), out = d.getMonth() !== cursor.getMonth();
              return (
                <span role="gridcell" key={key}>
                  <button type="button" className={cn('mday', out && 'out', key === today && 'today', key === selected && 'sel')} data-mday={key} tabIndex={key === selected ? 0 : -1}
                    aria-label={`${fmtLong(d)}${has.has(key) ? ', has events' : ''}`} aria-pressed={key === selected} onClick={() => onSelect(key)}>
                    {key === today && <Cookie />}<span className="relative">{d.getDate()}</span>{has.has(key) && <i aria-hidden="true" />}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
