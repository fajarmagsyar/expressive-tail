'use client';

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useDismiss } from '../../lib/hooks';
import { Icon } from './Icon';

/** Menu surface. Position it inside a `relative` parent; control `open` yourself (see useDismiss). */
export function Menu({ open, children, className, style }: { open: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={cn('menu', open && 'open', className)} style={style} role="menu">{children}</div>;
}

export function MenuItem({ icon, iconClassName, children, onClick }: { icon?: string; iconClassName?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" role="menuitem" className="sl" onClick={onClick}>
      {icon && <Icon name={icon} className={iconClassName} />}
      {children}
    </button>
  );
}

export interface FabMenuItem { icon: string; label: string; onClick?: () => void }
export interface FabMenuProps {
  items: FabMenuItem[];
  icon?: string;
  /** Text shown next to the icon when the FAB is extended (e.g. in an expanded rail). */
  label?: string;
  /** 'up': items stack above the FAB (mobile, bottom-right). 'down': items drop below it (rail). */
  direction?: 'up' | 'down';
  tone?: 'primary' | 'tertiary';
  className?: string;
  id?: string;
}

/** FAB that morphs round and opens a staggered menu of pill items. */
export function FabMenu({ items, icon = 'edit', label, direction = 'up', tone = 'tertiary', className, id }: FabMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  const pick = (it: FabMenuItem) => { it.onClick?.(); setTimeout(() => setOpen(false), 120); };
  const fab = (
    <button type="button" className={cn('fab sl spring', tone === 'tertiary' && 'tertiary')} aria-expanded={open} aria-haspopup="menu" aria-label={label ?? 'Create'}
      onClick={() => setOpen(o => !o)}>
      <Icon name={open ? 'close' : icon} />
      {label && <span className="fab-lab">{label}</span>}
    </button>
  );
  if (direction === 'down') {
    return (
      <div ref={ref} className={cn('relative', className)}>
        {fab}
        <div className={cn('fabmenu items-start! absolute left-0 top-[calc(100%+8px)] z-50', open && 'open')}>
          {items.map((it, i) => (
            <button key={it.label} type="button" className="fab-item sl origin-left!" style={{ '--i': i } as CSSProperties} onClick={() => pick(it)}>
              <Icon name={it.icon} />{it.label}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div ref={ref} id={id} className={cn('fabmenu', open && 'open', className)}>
      {items.map((it, i) => (
        <button key={it.label} type="button" className="fab-item sl" style={{ '--i': items.length - i } as CSSProperties} onClick={() => pick(it)}>
          <Icon name={it.icon} />{it.label}
        </button>
      ))}
      {fab}
    </div>
  );
}
