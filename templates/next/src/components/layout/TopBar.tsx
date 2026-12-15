'use client';

import { useEffect, useRef, useState } from 'react';
import { useDismiss, useTheme } from '../../lib/hooks';
import { Button, Icon, IconButton, Menu, MenuItem, Shape } from '../ui';

function Notifications() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  const items = [
    { icon: 'shopping_bag', cls: 'text-primary!', title: 'New order #10482', sub: 'Mira Okafor · 2 min ago' },
    { icon: 'inventory', cls: 'text-tertiary!', title: 'Low stock', sub: 'Aurora Desk Lamp · 18% left' },
    { icon: 'rate_review', cls: 'text-secondary!', title: '3 new reviews', sub: 'Average 4.8 ★' },
    { icon: 'undo', cls: 'text-error!', title: 'Refund requested', sub: 'Order #10479' },
  ];
  return (
    <div ref={ref} className="relative">
      <IconButton icon="notifications" label="Notifications, 4 unread" data-tip="Notifications" size="md" badge={4} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)} />
      <Menu open={open} className="w-[340px]! max-w-[calc(100vw-24px)]">
        <div className="px-3 pt-2 pb-3 flex items-center justify-between"><span className="headline text-lg">Notifications</span><Button size="xs" variant="text">Mark all read</Button></div>
        {items.map(n => (
          <MenuItem key={n.title} icon={n.icon} iconClassName={`filled ${n.cls}`} onClick={() => setOpen(false)}>
            <span className="flex-1"><b>{n.title}</b><br /><span className="text-on-surface-variant text-xs">{n.sub}</span></span>
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}

function Account({ navigate }: { navigate: (to: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button type="button" className="w-14 h-14 grid place-items-center rounded-full sl" aria-label="Account: Rae Andersen" data-tip="Account" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <Shape shape="sunny" fill="var(--md-tertiary-container)" twist className="w-11 h-11">
          <text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--md-on-tertiary-container)">RA</text>
        </Shape>
      </button>
      <Menu open={open}>
        <div className="px-3 py-2"><div className="font-semibold">Rae Andersen</div><div className="text-xs text-on-surface-variant">Owner · Bloom Store</div></div>
        <hr />
        <MenuItem icon="person" onClick={() => { setOpen(false); navigate('/settings'); }}>Profile</MenuItem>
        <MenuItem icon="credit_card" onClick={() => { setOpen(false); navigate('/settings?tab=billing'); }}>Billing</MenuItem>
        <MenuItem icon="logout" onClick={() => { setOpen(false); navigate('/signin'); }}>Sign out</MenuItem>
      </Menu>
    </div>
  );
}

export interface TopBarProps {
  query: string;
  onQuery: (q: string) => void;
  onSearch: (q: string) => void;
  onMenu: () => void;
  drawerOpen: boolean;
  navigate: (to: string) => void;
}

export function TopBar({ query, onQuery, onSearch, onMenu, drawerOpen, navigate }: TopBarProps) {
  const { dark, toggle } = useTheme();
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <header id="topbar" className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 md:px-6 py-3">
        <IconButton icon="menu" label="Open navigation" size="md" className="md:hidden" aria-expanded={drawerOpen} onClick={onMenu} />
        <form role="search" className="search flex-1 min-w-0 max-w-[640px]" onSubmit={e => { e.preventDefault(); onSearch(query.trim()); }}>
          <Icon name="search" className="text-on-surface-variant" />
          <input ref={search} type="search" aria-label="Search orders, customers, products" placeholder="Search orders, customers, products…" value={query} onChange={e => onQuery(e.target.value)} />
          <kbd className="hidden sm:inline-flex items-center h-7 px-2.5 rounded-full bg-surface-container-highest text-xs font-semibold text-on-surface-variant">⌘K</kbd>
        </form>
        <div className="ml-auto flex items-center gap-0 sm:gap-1 flex-none">
          <Notifications />
          <IconButton icon={dark ? 'light_mode' : 'dark_mode'} label={dark ? 'Switch to light theme' : 'Switch to dark theme'} data-tip="Theme" size="md" onClick={toggle} />
          <Account navigate={navigate} />
        </div>
      </div>
    </header>
  );
}
