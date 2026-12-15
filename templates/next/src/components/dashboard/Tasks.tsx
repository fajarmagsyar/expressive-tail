'use client';

import { useState, type FormEvent } from 'react';
import { tasks as seed, type Task } from '../../data/dashboard';
import { cn } from '../../lib/cn';
import { useEnter } from '../../lib/hooks';
import { Checkbox, Icon, WavyCircular, useSnackbar } from '../ui';

type Item = Task & { id: number; fresh?: boolean };

function TaskRow({ t, onToggle }: { t: Item; onToggle: (done: boolean) => void }) {
  const ref = useEnter<HTMLLabelElement>(0, !!t.fresh, { opacity: 0, translate: '0 -12px', scale: 0.9 });
  return (
    <label ref={ref} className={cn('spring flex items-center gap-2 pl-1 pr-4 py-1.5 bg-surface-container-lowest cursor-pointer', t.done && 'opacity-60')}>
      <Checkbox as="span" checked={t.done} onChange={e => onToggle(e.target.checked)} />
      <span className="flex-1 min-w-0">
        <span className={cn('block font-medium truncate', t.done && 'line-through decoration-2 decoration-primary')}>{t.title}</span>
        <span className="text-xs text-on-surface-variant">{t.due} · {t.tag}</span>
      </span>
    </label>
  );
}

export function Tasks() {
  const snack = useSnackbar();
  const [tasks, setTasks] = useState<Item[]>(() => seed.map((t, i) => ({ ...t, id: i })));
  const [text, setText] = useState('');
  const left = tasks.filter(t => !t.done).length;
  const toggle = (id: number, done: boolean) => {
    const next = tasks.map(t => (t.id === id ? { ...t, done } : t));
    setTasks(next);
    if (next.every(t => t.done)) snack('All done. Go have a coffee ☕');
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim(); if (!v) return;
    setTasks(ts => [{ id: Date.now(), title: v, due: 'Today', done: false, tag: 'Inbox', fresh: true }, ...ts]);
    setText('');
  };
  return (
    <section className="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div><h2 className="headline text-2xl">Tasks</h2><div className="text-sm text-on-surface-variant mt-1">{left} left today</div></div>
        <WavyCircular value={tasks.length ? (tasks.length - left) / tasks.length : 0} stroke={5} amplitude={1} waves={8} className="w-10 h-10" label="Tasks completed" />
      </div>
      <div className="xlist">{tasks.map(t => <TaskRow key={t.id} t={t} onToggle={d => toggle(t.id, d)} />)}</div>
      <form className="search mt-4 h-14 bg-surface-container-highest!" onSubmit={add}>
        <Icon name="add_task" className="text-on-surface-variant" />
        <input placeholder="Add a task" aria-label="New task" value={text} onChange={e => setText(e.target.value)} />
        <button type="submit" className="ibtn v-filled sl spring" aria-label="Add task"><Icon name="arrow_upward" /></button>
      </form>
    </section>
  );
}
