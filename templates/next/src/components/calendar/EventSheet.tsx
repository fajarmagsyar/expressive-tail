'use client';

import { useRef } from 'react';
import type { CalEvent } from '../../data/calendar';
import { cn } from '../../lib/cn';
import { Button, Icon, IconButton, Shape, useModal } from '../ui';
import { cal, fmtLong, parse, timeLabel } from './dates';
import { TONE } from './tone';

export interface EventSheetProps {
  open: boolean;
  /** Kept while closing so the sheet slides out with its content. */
  event: CalEvent | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Event details side sheet; initial focus on Edit. */
export function EventSheet({ open, event: e, onClose, onEdit, onDelete }: EventSheetProps) {
  const ref = useRef<HTMLElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  useModal(ref, open, onClose, () => editRef.current);
  const c = e ? cal(e.cal) : null;
  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <aside ref={ref} className={cn('sheet', open && 'open')} role="dialog" aria-modal="true" aria-labelledby="sheetTitle" inert={!open}>
        {e && c && (
          <>
            <div className="p-6 pb-0 flex items-start justify-between gap-3">
              <span className="relative w-16 h-16 grid place-items-center flex-none" aria-hidden="true">
                <Shape shape="flower8" fill={TONE[c.tone].fill} className="absolute inset-0 w-full h-full" />
                <Icon name="event" filled className="relative" style={{ color: TONE[c.tone].ink }} />
              </span>
              <IconButton icon="close" label="Close details" data-tip="Close" onClick={onClose} />
            </div>
            <div className="p-6 flex flex-col gap-5">
              <div>
                <h2 className="display text-[36px]" id="sheetTitle">{e.title}</h2>
                <span className="inline-flex items-center h-7 px-3 mt-3 rounded-full text-sm font-semibold" style={{ background: TONE[c.tone].fill, color: TONE[c.tone].ink }}>{c.name}</span>
              </div>
              <ul className="xlist">
                <li className="flex items-center gap-3 px-4 py-3 bg-surface-container"><Icon name="calendar_today" className="text-on-surface-variant" />{fmtLong(parse(e.date))}</li>
                <li className="flex items-center gap-3 px-4 py-3 bg-surface-container"><Icon name="schedule" className="text-on-surface-variant" />{timeLabel(e)}</li>
                <li className="flex items-center gap-3 px-4 py-3 bg-surface-container"><Icon name="notifications" className="text-on-surface-variant" />10 minutes before</li>
              </ul>
              {e.note && <p className="text-on-surface-variant">{e.note}</p>}
              <div className="flex gap-2 mt-2">
                <Button ref={editRef} size="md" variant="filled" icon="edit" className="flex-1" onClick={onEdit}>Edit</Button>
                <Button size="md" variant="tonal" icon="delete" onClick={onDelete}>Delete</Button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
