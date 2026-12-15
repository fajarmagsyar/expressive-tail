'use client';

import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react';
import { priorities, type Card } from '../../data/tasks';
import { cn } from '../../lib/cn';
import { Avatar, Icon } from '../ui';
import { TONE } from '../calendar/tone';
import { person, progress } from './util';

/** Static wavy progress line (cheap: no animation loop per card). */
function WavyStatic({ p, label }: { p: number; label: string }) {
  const W = 200, mid = 6, a = 2.4, lam = 16, end = 2 + (W - 4) * p;
  let d = '';
  for (let x = 2; x <= end; x += 2) d += (d ? 'L' : 'M') + x + ' ' + (mid + a * Math.min(1, (end - 2) / 30) * Math.sin((x / lam) * Math.PI * 2)).toFixed(2);
  const ts = Math.min(W - 2, end + 7);
  return (
    <svg viewBox={`0 0 ${W} 12`} preserveAspectRatio="none" className="w-full h-3 block" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}>
      {p > 0 && <path d={d} fill="none" stroke="var(--md-primary)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
      {ts < W - 2 && <path d={`M${ts} ${mid}L${W - 2} ${mid}`} stroke="var(--md-secondary-container)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

export interface KanbanCardProps {
  c: Card;
  hidden?: boolean;
  menuOpen: boolean;
  onOpen: () => void;
  onMenu: (e: MouseEvent<HTMLButtonElement>) => void;
  onMenuKey: (e: KeyboardEvent<HTMLButtonElement>) => void;
  onMoveKey: (dir: 'up' | 'down' | 'left' | 'right') => void;
}

const DIRS: Record<string, 'up' | 'down' | 'left' | 'right'> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

export function KanbanCard({ c, hidden, menuOpen, onOpen, onMenu, onMenuKey, onMoveKey }: KanbanCardProps) {
  const pr = priorities[c.priority], p = progress(c), done = c.checklist.filter(i => i.done).length;
  return (
    <li className={cn('kcard spring', c.col === 'done' && 'is-done')} data-id={c.id} style={hidden ? { display: 'none' } : undefined}>
      <div className="flex items-start gap-2">
        <div className="flex flex-wrap gap-1 flex-1 min-w-0">{c.tags.map(t => <span key={t} className="ktag">{t}</span>)}</div>
        <span className="kprio" style={{ background: TONE[pr.tone].fill, color: TONE[pr.tone].ink } as CSSProperties} data-tip={`${pr.label} priority`} aria-label={`${pr.label} priority`} role="img">
          <Icon name={pr.icon} className="text-[18px]" />
        </span>
        <button type="button" className="ibtn narrow v-standard sl spring kmenu -mr-1 -mt-1" aria-label={`Actions for ${c.title}`} data-tip="Actions"
          aria-haspopup="menu" aria-expanded={menuOpen} aria-controls="cardMenu" onClick={onMenu} onKeyDown={onMenuKey}>
          <Icon name="more_vert" />
        </button>
      </div>
      <button type="button" className="kopen headline text-[17px] leading-snug text-left mt-2" aria-describedby="kbdHelp" onClick={onOpen}
        onKeyDown={e => { const dir = DIRS[e.key]; if (!e.altKey || !dir) return; e.preventDefault(); onMoveKey(dir); }}>
        {c.col === 'done' && <span className="ms filled text-primary text-[18px] align-[-3px] mr-1" aria-hidden="true">check_circle</span>}
        {c.title}
      </button>
      {c.checklist.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-on-surface-variant mb-1"><span>Checklist</span><span className="tabular-nums">{done}/{c.checklist.length}</span></div>
          <WavyStatic p={p} label={`Checklist ${done} of ${c.checklist.length} done`} />
        </div>
      )}
      <div className="flex items-center gap-2 mt-3">
        <div className="flex -space-x-1" aria-label={`Assigned to ${c.who.join(', ')}`} role="img">
          {c.who.map(n => { const ps = person(n); return <span key={n} className="kav"><Avatar name={n} shape={ps.shape} tone={ps.tone} className="w-8 h-8" /></span>; })}
        </div>
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant"><Icon name="event" className="text-[16px]" /><span className="sr-only">Due</span>{c.due}</span>
        {c.comments > 0 && <span className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant"><Icon name="chat_bubble" className="text-[16px]" />{c.comments}<span className="sr-only"> comments</span></span>}
      </div>
    </li>
  );
}
