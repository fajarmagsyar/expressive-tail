'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { placeFloating, type Placement } from 'expressivetail';
import { cn } from '../../lib/cn';
import { Icon } from '../ui';

/**
 * Menu trigger state. Spread `trigger` on the button; pass `menu` to <PopMenu>.
 * Click toggles (keyboard click focuses the first item), ArrowDown opens, Escape/Tab close and return focus.
 */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const focusFirst = useRef(false);
  const id = useId();
  const close = (restore = false) => { setOpen(false); if (restore) ref.current?.focus(); };
  return {
    open,
    close,
    trigger: {
      ref,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': open,
      'aria-controls': id,
      onClick: (e: MouseEvent) => { focusFirst.current = e.detail === 0; setOpen(o => !o); },
      onKeyDown: (e: KeyboardEvent) => { if (e.key === 'ArrowDown') { e.preventDefault(); focusFirst.current = true; setOpen(true); } },
    },
    menu: { id, open, close, anchor: ref, focusFirst },
  };
}

type MenuState = ReturnType<typeof useMenu>['menu'];

/** Fixed-positioned menu portalled to <body> so no card can clip it. */
export function PopMenu({ menu, label, placement = 'bottom-end', className, children }: { menu: MenuState; label: string; placement?: Placement; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = () => [...(ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])].filter(x => !(x as HTMLButtonElement).disabled);

  useLayoutEffect(() => {
    if (!menu.open || !ref.current || !menu.anchor.current) return;
    placeFloating(ref.current, menu.anchor.current, { placement });
    if (!menu.focusFirst.current) return;
    const t = setTimeout(() => items()[0]?.focus(), 30);
    return () => clearTimeout(t);
  }, [menu.open]);

  // outside click closes
  useEffect(() => {
    if (!menu.open) return;
    const onDoc = (e: globalThis.MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || menu.anchor.current?.contains(t)) return;
      menu.close();
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, [menu.open]);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onKeyDown = (e: KeyboardEvent) => {
    const list = items(), i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(list.length - 1);
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); menu.close(true); }
  };
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest('[role^="menuitem"]')) { clearTimeout(timer.current); timer.current = setTimeout(() => menu.close(true), 90); }
  };

  if (!mounted) return null;
  return createPortal(
    <div ref={ref} id={menu.id} role="menu" aria-label={label} className={cn('menu fixed', menu.open && 'open', className)} onKeyDown={onKeyDown} onClick={onClick}>
      {children}
    </div>,
    document.body,
  );
}

export function PopMenuItem({ icon, children, onClick }: { icon?: string; children: ReactNode; onClick?: () => void }) {
  return <button type="button" role="menuitem" tabIndex={-1} className="sl" onClick={onClick}>{icon && <Icon name={icon} />}{children}</button>;
}

export function PopMenuRadio({ checked, children, onClick }: { checked: boolean; children: ReactNode; onClick?: () => void }) {
  return <button type="button" role="menuitemradio" aria-checked={checked} tabIndex={-1} className="sl" onClick={onClick}><Icon name={checked ? 'check' : ''} />{children}</button>;
}

export type { RefObject };
