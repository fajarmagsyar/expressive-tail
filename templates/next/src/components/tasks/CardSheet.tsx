'use client';

import { useState, type FormEvent } from 'react';
import { columns, priorities, type Card, type ColId } from '../../data/tasks';
import { cn } from '../../lib/cn';
import { Avatar, Button, Checkbox, ConnectedGroup, Icon, IconButton, Sheet, WavyLinear } from '../ui';
import { TONE } from '../calendar/tone';
import { colOf, person, progress } from './util';

export interface CardSheetProps {
  open: boolean;
  /** Kept while closing so the sheet slides out with its content. */
  card: Card | null;
  onClose: () => void;
  onStatus: (col: ColId) => void;
  onToggleItem: (index: number, done: boolean) => void;
  onComment: () => void;
  onDelete: () => void;
}

function Body({ c, open, onClose, onStatus, onToggleItem, onComment, onDelete }: Omit<CardSheetProps, 'card'> & { c: Card }) {
  const [comment, setComment] = useState('');
  const col = colOf(c.col), pr = priorities[c.priority], p = progress(c);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!comment.trim()) return; setComment(''); onComment(); };
  return (
    <>
      <div className="p-6 pb-2 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full text-sm font-semibold" style={{ background: TONE[col.tone].fill, color: TONE[col.tone].ink }}>
          <Icon name={col.icon} className="text-[18px]" />{col.name}
        </span>
        <IconButton icon="close" label="Close card" data-tip="Close" onClick={onClose} />
      </div>
      <div className="px-6 pb-6 flex flex-col gap-6">
        <h2 className="display text-[32px] leading-tight" id="cardSheetTitle">{c.title}</h2>
        <ConnectedGroup size="sm" label="Status" showCheck value={c.col} onChange={onStatus} options={columns.map(x => ({ value: x.id, label: x.name }))} />
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-md bg-surface-container px-4 py-3"><dt className="text-xs text-on-surface-variant">Priority</dt>
            <dd className="font-semibold flex items-center gap-1 mt-0.5"><Icon name={pr.icon} className="text-[18px]" style={{ color: TONE[pr.tone].strong }} />{pr.label}</dd></div>
          <div className="rounded-md bg-surface-container px-4 py-3"><dt className="text-xs text-on-surface-variant">Due</dt><dd className="font-semibold mt-0.5">{c.due}</dd></div>
        </dl>
        <section><h3 className="label-caps mb-2">Description</h3><p className="text-on-surface-variant leading-relaxed">{c.desc || 'No description yet.'}</p></section>
        <section>
          <div className="flex items-center justify-between mb-2"><h3 className="label-caps">Checklist</h3><span className="text-sm font-semibold tabular-nums">{c.checklist.length ? `${Math.round(p * 100)}%` : ''}</span></div>
          {c.checklist.length ? (
            <>
              {open ? <WavyLinear value={p} delay={200} className="mb-2" label="Checklist progress" /> : <svg className="w-full h-4 block mb-2" aria-hidden="true" />}
              <ul className="xlist">
                {c.checklist.map((it, i) => (
                  <li key={i}>
                    <label className="flex items-center gap-2 pr-4 py-1 bg-surface-container cursor-pointer">
                      <Checkbox as="span" checked={it.done} onChange={e => onToggleItem(i, e.target.checked)} />
                      <span className={cn('flex-1', it.done && 'line-through text-on-surface-variant')}>{it.t}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          ) : <p className="text-on-surface-variant">No checklist items.</p>}
        </section>
        <section>
          <h3 className="label-caps mb-2">Assignees</h3>
          <ul className="flex flex-col gap-2">
            {c.who.map(n => { const ps = person(n); return <li key={n} className="flex items-center gap-3"><Avatar name={n} shape={ps.shape} tone={ps.tone} className="w-10 h-10" /><span className="font-medium">{n}</span></li>; })}
          </ul>
        </section>
        <section><h3 className="label-caps mb-2">Tags</h3><div className="flex flex-wrap gap-1.5">{c.tags.map(t => <span key={t} className="ktag">{t}</span>)}</div></section>
        <form className="search h-12 bg-surface-container-high!" onSubmit={submit}>
          <Icon name="chat_bubble" className="text-on-surface-variant" />
          <input placeholder={`Write a comment (${c.comments} so far)`} aria-label="Write a comment" value={comment} onChange={e => setComment(e.target.value)} />
          <button type="submit" className="ibtn v-filled sl spring" aria-label="Post comment"><Icon name="arrow_upward" /></button>
        </form>
        <Button variant="outlined" icon="delete" className="self-start text-error!" onClick={onDelete}>Delete card</Button>
      </div>
    </>
  );
}

/** Card detail side sheet: status, checklist with live wavy progress, comments. */
export function CardSheet({ card, ...rest }: CardSheetProps) {
  return (
    <Sheet open={rest.open} onClose={rest.onClose} labelledBy="cardSheetTitle">
      {card && <Body key={card.id} c={card} {...rest} />}
    </Sheet>
  );
}
