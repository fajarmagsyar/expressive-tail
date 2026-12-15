'use client';

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export interface TabItem<T extends string> { value: T; label: ReactNode; icon?: string }
export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  /** Expressive filled-pill variant. */
  pill?: boolean;
  className?: string;
  /** Prefix for tab/panel ids; panels use `${idBase}-panel-${value}`. */
  idBase?: string;
}

/** Tabs with roving focus (← → Home End). Pair each value with <TabPanel>. */
export function Tabs<T extends string>({ items, value, onChange, label, pill, className, idBase }: TabsProps<T>) {
  const auto = useId();
  const base = idBase ?? auto;
  const list = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    const i = items.findIndex(t => t.value === value);
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const next = items[(n + items.length) % items.length];
    onChange(next.value);
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`#${CSS.escape(`${base}-tab-${next.value}`)}`)?.focus());
  };
  return (
    <div ref={list} className={cn('tabs', pill && 'pill', className)} role="tablist" aria-label={label} onKeyDown={onKey}>
      {items.map(t => (
        <button key={t.value} type="button" role="tab" className="tab sl" id={`${base}-tab-${t.value}`} aria-controls={`${base}-panel-${t.value}`}
          aria-selected={t.value === value} tabIndex={t.value === value ? 0 : -1} onClick={() => onChange(t.value)}>
          {t.icon && <Icon name={t.icon} />}{t.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ idBase, value, active, children, className }: { idBase: string; value: string; active: boolean; children: ReactNode; className?: string }) {
  return <div role="tabpanel" id={`${idBase}-panel-${value}`} aria-labelledby={`${idBase}-tab-${value}`} hidden={!active} className={className}>{children}</div>;
}
