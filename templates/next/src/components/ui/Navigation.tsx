'use client';

import type { MouseEvent, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';
import { IconButton } from './Button';

export interface NavRailProps {
  expanded: boolean;
  onToggle: () => void;
  /** Usually a <FabMenu direction="down" label="Create" />. */
  fab?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/** Navigation rail that springs open from 96px to a 260px expanded drawer. */
export function NavRail({ expanded, onToggle, fab, children, footer, className }: NavRailProps) {
  return (
    <aside className={cn('rail hidden md:flex flex-col flex-none sticky top-0 h-screen py-4', className)} data-expanded={expanded}>
      <div className="flex flex-col items-start gap-4 px-5 mb-4 relative flex-none z-10">
        <IconButton icon={expanded ? 'menu_open' : 'menu'} label={expanded ? 'Collapse navigation' : 'Expand navigation'} size="md" onClick={onToggle} />
        {fab}
      </div>
      <nav aria-label="Main" className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col gap-0.5 pb-2" style={{ scrollbarWidth: 'thin' }}>
        {children}
        {footer && <div className="mt-auto pt-4 flex flex-col gap-0.5">{footer}</div>}
      </nav>
    </aside>
  );
}

export interface NavItemProps {
  icon: string;
  label: string;
  active?: boolean;
  /** Badge on the icon (collapsed rail / nav bar). 'dot' = small dot. */
  badge?: number | 'dot';
  /** Trailing count shown in the expanded rail. */
  count?: number;
  href?: string;
  onSelect?: () => void;
}

const handle = (onSelect?: () => void) => (e: MouseEvent) => { if (onSelect) { e.preventDefault(); onSelect(); } };

export function RailItem({ icon, label, active, badge, count, href = '#', onSelect }: NavItemProps) {
  return (
    <a href={href} className="rail-i" aria-current={active ? 'page' : undefined} onClick={handle(onSelect)}>
      <span className="ind"><Icon name={icon} />{badge !== undefined && <span className={cn('badge', badge === 'dot' && 'dot')} aria-hidden="true">{badge === 'dot' ? '' : badge}</span>}</span>
      <span className="lab">{label}</span>
      {count !== undefined && <span className="count">{count}</span>}
    </a>
  );
}

/** Bottom navigation bar (mobile). */
export function NavBar({ children, className }: { children: ReactNode; className?: string }) {
  return <nav className={cn('md:hidden fixed inset-x-0 bottom-0 z-40 h-20 bg-surface-container flex', className)} aria-label="Quick">{children}</nav>;
}

export function NavBarItem({ icon, label, active, badge, href = '#', onSelect }: NavItemProps) {
  return (
    <a href={href} className="nav-i" aria-current={active ? 'page' : undefined} onClick={handle(onSelect)}>
      <span className="ind"><Icon name={icon} />{badge !== undefined && <span className={cn('badge', badge === 'dot' && 'dot')} aria-hidden="true">{badge === 'dot' ? '' : badge}</span>}</span>
      <span className="lab">{label}</span>
    </a>
  );
}
