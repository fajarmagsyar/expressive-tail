'use client';

import { useRef, type CSSProperties, type FormEvent } from 'react';
import { calendars, type CalId } from '../../data/calendar';
import { cn } from '../../lib/cn';
import { Button, Icon, Shape, Switch, useModal } from '../ui';
import { TONE } from './tone';

export interface EventDraft { title: string; date: string; start: string; end: string; allDay: boolean; cal: CalId; note: string }

export interface EventDialogProps {
  open: boolean;
  editing: boolean;
  draft: EventDraft;
  onChange: (d: EventDraft) => void;
  onClose: () => void;
  onSave: () => void;
}

/** Create / edit event dialog (focus-trapped; Escape or scrim closes). */
export function EventDialog({ open, editing, draft, onChange, onClose, onSave }: EventDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  useModal(ref, open, onClose, () => titleRef.current);
  const set = <K extends keyof EventDraft>(k: K, v: EventDraft[K]) => onChange({ ...draft, [k]: v });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const end = endRef.current!;
    if (!draft.allDay && draft.end <= draft.start) { end.setCustomValidity('End must be after start'); end.reportValidity(); return; }
    end.setCustomValidity('');
    onSave();
  };
  const dim = { opacity: draft.allDay ? 0.4 : 1 };
  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <div ref={ref} className={cn('dialog', open && 'open')} role="dialog" aria-modal="true" aria-labelledby="evtDlgTitle" inert={!open}>
        <div className="flex items-center gap-4 mb-6">
          <span className="relative w-14 h-14 grid place-items-center flex-none" aria-hidden="true">
            <Shape shape="cookie12" fill="var(--md-primary-container)" className="absolute inset-0 w-full h-full" />
            <Icon name="event" filled className="relative text-on-primary-container" />
          </span>
          <h2 className="headline text-2xl" id="evtDlgTitle">{editing ? 'Edit event' : 'New event'}</h2>
        </div>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <label className="tf filled"><input ref={titleRef} name="title" placeholder=" " required value={draft.title} onChange={e => set('title', e.target.value)} /><span>Title</span></label>
          <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_1fr_1fr] gap-3">
            <label className="tf filled"><input name="date" type="date" placeholder=" " required value={draft.date} onChange={e => set('date', e.target.value)} /><span>Date</span></label>
            <label className="tf filled" style={dim}><input name="start" type="time" placeholder=" " value={draft.start} disabled={draft.allDay} onChange={e => set('start', e.target.value)} /><span>Starts</span></label>
            <label className="tf filled" style={dim}><input ref={endRef} name="end" type="time" placeholder=" " value={draft.end} disabled={draft.allDay} onChange={e => { e.target.setCustomValidity(''); set('end', e.target.value); }} /><span>Ends</span></label>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold" id="allDayLbl">All day</span>
            <Switch name="allDay" aria-labelledby="allDayLbl" checked={draft.allDay} onChange={e => set('allDay', e.target.checked)} />
          </div>
          <fieldset>
            <legend className="label-caps mb-1">Calendar</legend>
            <div className="grid grid-cols-2 gap-x-2">
              {calendars.map(c => (
                <label key={c.id} className="flex items-center gap-1 cursor-pointer rounded-full pr-3 hover:bg-surface-container-highest">
                  <span className="rb calrb" style={{ '--cb-c': TONE[c.tone].strong } as CSSProperties}>
                    <input type="radio" name="cal" value={c.id} checked={draft.cal === c.id} onChange={() => set('cal', c.id)} /><span className="dot" />
                  </span>
                  {c.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="tf filled"><textarea name="note" rows={2} placeholder=" " value={draft.note} onChange={e => set('note', e.target.value)} /><span>Notes</span></label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="text" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="filled" icon="check">Save</Button>
          </div>
        </form>
      </div>
    </>
  );
}
