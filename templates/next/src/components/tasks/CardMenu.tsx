'use client';

import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { placeFloating } from 'expressivetail';
import { columns, type ColId } from '../../data/tasks';
import { cn } from '../../lib/cn';
import { Icon } from '../ui';

export type MenuAction = { move: ColId } | { act: 'up' | 'down' | 'open' | 'delete' };

export interface CardMenuProps {
  /** Trigger element while open, null when closed. */
  anchor: HTMLElement | null;
  /** Column of the card the menu is for (that "Move to" item is disabled). */
  col: ColId | null;
  focusFirst: boolean;
  onClose: (restoreFocus: boolean) => void;
  onPick: (a: MenuAction) => void;
}

/** One fixed-positioned "Move to…" menu shared by every card (fixed so the board's scroller can't clip it). */
export function CardMenu({ anchor, col, focusFirst, onClose, onPick }: CardMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const open = !!anchor;
  const items = () => [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])].filter(b => !b.disabled);

  useLayoutEffect(() => { if (anchor && ref.current) placeFloating(ref.current, anchor, { placement: 'bottom-end' }); }, [anchor]);
  useEffect(() => {
    if (!anchor) return;
    const t = focusFirst ? setTimeout(() => items()[0]?.focus(), 30) : undefined;
    const onDoc = (e: MouseEvent) => {
      const n = e.target as Node;
      if (!ref.current?.contains(n) && !anchor.contains(n)) onClose(false);
    };
    document.addEventListener('click', onDoc);
    return () => { clearTimeout(t); document.removeEventListener('click', onDoc); };
  }, [anchor]);

  const onKey = (e: KeyboardEvent) => {
    const list = items(), i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
    if (e.key === 'Home') { e.preventDefault(); list[0]?.focus(); }
    if (e.key === 'End') { e.preventDefault(); list[list.length - 1]?.focus(); }
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); onClose(true); }
  };
  const item = (key: string, icon: string, label: string, a: MenuAction, disabled = false) => (
    <button key={key} type="button" role="menuitem" tabIndex={-1} className="sl" disabled={disabled} onClick={() => onPick(a)}>
      <Icon name={icon} />{label}
    </button>
  );
  return (
    <div ref={ref} id="cardMenu" className={cn('menu fixed', open && 'open')} role="menu" aria-label="Card actions" onKeyDown={onKey} inert={!open}>
      <div className="px-3 pt-1 pb-1 label-caps" role="presentation">Move to</div>
      {columns.map(c => item(c.id, c.icon, c.name, { move: c.id }, c.id === col))}
      <hr role="separator" />
      {item('up', 'arrow_upward', 'Move up', { act: 'up' })}
      {item('down', 'arrow_downward', 'Move down', { act: 'down' })}
      {item('open', 'open_in_full', 'Open details', { act: 'open' })}
      {item('delete', 'delete', 'Delete', { act: 'delete' })}
    </div>
  );
}
