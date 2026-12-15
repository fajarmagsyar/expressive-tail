'use client';

import type { CalEvent } from '../../data/calendar';
import { cal, pillStyle, timeLabel, toneOf } from './dates';

export function AgendaRow({ e, onOpen }: { e: CalEvent; onOpen: (id: string) => void }) {
  return (
    <li>
      <button type="button" className="w-full flex items-center gap-4 px-4 py-3 bg-surface-container text-left sl spring" data-evt={e.id} onClick={() => onOpen(e.id)}>
        <span className="w-1.5 self-stretch rounded-full flex-none" style={{ background: toneOf(e).strong }} aria-hidden="true" />
        <span className="w-[5.5rem] sm:w-24 flex-none text-xs sm:text-sm font-semibold tabular-nums">{timeLabel(e)}</span>
        <span className="flex-1 min-w-0 font-medium truncate">{e.title}</span>
        <span className="text-xs font-semibold px-2.5 h-6 rounded-full hidden sm:grid place-items-center flex-none" style={pillStyle(e)}>{cal(e.cal).name}</span>
      </button>
    </li>
  );
}
