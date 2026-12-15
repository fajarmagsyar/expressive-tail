'use client';

import type { CalEvent } from '../../data/calendar';
import { cn } from '../../lib/cn';
import { AgendaRow } from './AgendaRow';
import { addDays, Cookie, DOW, dow, fmtLong, ymd } from './dates';

/** Every day of the cursor's month that has events. */
export function AgendaView({ cursor, today, onDay, onOpenEvent }: { cursor: Date; today: string; onDay: (key: string) => CalEvent[]; onOpenEvent: (id: string) => void }) {
  const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const end = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const days: { d: Date; key: string; list: CalEvent[] }[] = [];
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    const key = ymd(d), list = onDay(key);
    if (list.length) days.push({ d, key, list });
  }
  if (!days.length) return <p className="text-on-surface-variant p-6">No events this month.</p>;
  return (
    <ol className="divide-y divide-outline-variant/50">
      {days.map(({ d, key, list }) => (
        <li key={key} className="flex gap-4 py-3">
          <div className="w-14 flex-none text-center">
            <div className="text-xs font-semibold text-on-surface-variant">{DOW[dow(d)]}</div>
            <div className={cn('relative w-12 h-12 mx-auto grid place-items-center headline text-xl', key === today && 'text-on-primary')}>
              {key === today && <Cookie />}<span className="relative">{d.getDate()}</span>
            </div>
          </div>
          <ul className="xlist flex-1 min-w-0" aria-label={fmtLong(d)}>{list.map(e => <AgendaRow key={e.id} e={e} onOpen={onOpenEvent} />)}</ul>
        </li>
      ))}
    </ol>
  );
}
