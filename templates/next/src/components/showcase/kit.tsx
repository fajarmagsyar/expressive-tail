'use client';

/* Local building blocks for the Components / Settings / Help / Sign-in pages.
   They mirror vanilla's lib/ui.js behaviour where the shared components/ui primitives differ
   (menus that escape clipping containers, `tab sl` tabs, min/max/prefix sliders, plain dialogs). */
import {
  useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { placeFloating, type Placement } from 'expressivetail';
import { cn } from '../../lib/cn';
import { useMounted } from '../../lib/hooks';
import { Icon, useModal } from '../ui';

/* ───────────── menus: fixed-positioned in <body> so nothing can clip them ───────────── */

let closeOpenMenu: (() => void) | null = null;

export interface AnchoredMenu {
  open: boolean;
  /** Spread on the trigger button. */
  triggerProps: {
    ref: RefObject<HTMLButtonElement | null>;
    'aria-haspopup': 'menu';
    'aria-expanded': boolean;
    'aria-controls': string;
    onClick: (e: MouseEvent<HTMLButtonElement>) => void;
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  };
  /** Render the menu surface (portalled into <body>). */
  render: (children: ReactNode, opts?: { className?: string; label?: string; style?: CSSProperties }) => ReactNode;
  close: (restoreFocus?: boolean) => void;
}

const ITEMS = '[role="menuitem"]:not([disabled])';

/** Wire a trigger to a `.menu` / `.fabmenu`. Arrow keys / Home / End move between items; Escape or Tab closes and returns focus. */
export function useAnchoredMenu({ placement = 'bottom-end', kind = 'menu' }: { placement?: Placement; kind?: 'menu' | 'fabmenu' } = {}): AnchoredMenu {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const focusFirst = useRef(false);
  const id = useId();
  const mounted = useMounted();

  const close = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  };
  const show = (first: boolean) => {
    closeOpenMenu?.();
    focusFirst.current = first;
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open || !menu.current || !trigger.current) return;
    const m = menu.current, t = trigger.current;
    const place = () => placeFloating(m, t, { placement });
    place();
    const self = () => setOpen(false);
    closeOpenMenu = self;
    const ft = focusFirst.current ? setTimeout(() => m.querySelector<HTMLElement>(ITEMS)?.focus(), 30) : undefined;
    const onDoc = (e: globalThis.MouseEvent) => { if (!m.contains(e.target as Node) && !t.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', onDoc);
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => {
      clearTimeout(ft);
      if (closeOpenMenu === self) closeOpenMenu = null;
      document.removeEventListener('click', onDoc);
      removeEventListener('resize', place);
      removeEventListener('scroll', place, true);
    };
  }, [open, placement]);

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = [...e.currentTarget.querySelectorAll<HTMLElement>(ITEMS)];
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(list.length - 1);
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close(true); }
  };
  const onMenuClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(ITEMS)) setTimeout(() => close(true), 90);
  };

  return {
    open,
    close,
    triggerProps: {
      ref: trigger,
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': id,
      onClick: e => (open ? close() : show(e.detail === 0)), // keyboard click → focus first item
      onKeyDown: e => { if (e.key === 'ArrowDown') { e.preventDefault(); show(true); } },
    },
    render: (children, { className, label, style } = {}) => mounted && createPortal(
      <div ref={menu} id={id} role="menu" aria-label={label} className={cn(kind, 'fixed', open && 'open', className)} style={style}
        onKeyDown={onMenuKey} onClick={onMenuClick}>
        {children}
      </div>,
      document.body,
    ),
  };
}

export function KitMenuItem({ icon, iconClassName, className, children, onClick }: { icon?: string; iconClassName?: string; className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" role="menuitem" tabIndex={-1} className={cn('sl', className)} onClick={onClick}>
      {icon && <Icon name={icon} className={iconClassName} />}{children}
    </button>
  );
}

/* ───────────── tabs (`tab sl`, roving focus) ───────────── */

export interface KitTab<T extends string> { value: T; label: ReactNode }

export function KitTabs<T extends string>({ items, value, onChange, label, pill, className, idBase }: {
  items: KitTab<T>[]; value: T; onChange: (v: T) => void; label: string; pill?: boolean; className?: string; idBase: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent) => {
    const i = items.findIndex(t => t.value === value);
    const n = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 } as Record<string, number>)[e.key];
    if (n === undefined) return;
    e.preventDefault();
    const next = items[(n + items.length) % items.length];
    onChange(next.value);
    list.current?.querySelector<HTMLElement>(`#${CSS.escape(`${idBase}-tab-${next.value}`)}`)?.focus();
  };
  return (
    <div ref={list} role="tablist" aria-label={label} className={cn('tabs', pill && 'pill', className)} onKeyDown={onKey}>
      {items.map(t => (
        <button key={t.value} type="button" role="tab" className="tab sl" id={`${idBase}-tab-${t.value}`} aria-controls={`${idBase}-panel-${t.value}`}
          aria-selected={t.value === value} tabIndex={t.value === value ? 0 : -1} onClick={() => onChange(t.value)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────── slider with min / max / prefix ───────────── */

export function RangeSlider({ defaultValue = 40, min = 0, max = 100, label, xl, icon, prefix = '' }: {
  defaultValue?: number; min?: number; max?: number; label: string; xl?: boolean; icon?: string; prefix?: string;
}) {
  const [v, setV] = useState(defaultValue);
  return (
    <div className={cn('slider', xl && 'xl')} style={{ '--v': (v - min) / (max - min) } as CSSProperties}>
      <div className="sa">{icon && <Icon name={icon} />}</div>
      <div className="sh" />
      <div className="si" />
      <div className="lbl" aria-hidden="true">{prefix}{v}</div>
      <input type="range" min={min} max={max} value={v} aria-label={label} onChange={e => setV(+e.target.value)} />
    </div>
  );
}

/* ───────────── plain modal surfaces ───────────── */

/** `.dialog` with free-form content (the shared <Dialog> has a fixed header layout). */
export function PlainDialog({ open, onClose, labelledBy, describedBy, className, children }: {
  open: boolean; onClose: () => void; labelledBy: string; describedBy?: string; className?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, open, onClose);
  return (
    <>
      <div className={cn('scrim', open && 'open')} onClick={onClose} aria-hidden="true" />
      <div ref={ref} className={cn('dialog', open && 'open', className)} role="dialog" aria-modal="true" aria-labelledby={labelledBy} aria-describedby={describedBy} inert={!open}>
        {children}
      </div>
    </>
  );
}

/* ───────────── copy to clipboard ───────────── */

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return; } catch { /* fall back below */ }
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
}
