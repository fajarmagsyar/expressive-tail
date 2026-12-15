'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { installClipPaths, installTooltips } from 'expressivetail';
import { usePersistedFlag } from '../../lib/hooks';
import { bottomNav, footerNav, isActive, mainNav, titleFor } from '../../nav';
import { ReportDialog } from '../dashboard/ReportDialog';
import { Drawer, FabMenu, Icon, IconButton, NavBar, NavBarItem, NavRail, RailItem, Shape, SnackbarProvider } from '../ui';
import { ShellContext } from './ShellContext';
import { TopBar } from './TopBar';

export interface AppShellProps {
  /** Current pathname, from your router. */
  path: string;
  /** Current query string (e.g. "?q=mira"), from your router. */
  search?: string;
  /** Navigate to a path, from your router. */
  navigate: (to: string) => void;
  children: ReactNode;
}

/** Router-agnostic app frame: rail, top bar, drawer, bottom nav, FAB menus, report dialog, snackbar. */
export function AppShell(props: AppShellProps) {
  return <SnackbarProvider><Shell {...props} /></SnackbarProvider>;
}

function Shell({ path, search = '', navigate, children }: AppShellProps) {
  const [expanded, setExpanded] = usePersistedFlag('et-rail');
  const [report, setReport] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState('');
  const [live, setLive] = useState('');
  const defs = useRef<SVGDefsElement>(null);
  const first = useRef(true);
  const params = new URLSearchParams(search);
  const announce = (t: string) => { setLive(''); requestAnimationFrame(() => setLive(t)); };

  useEffect(() => {
    if (defs.current) installClipPaths(defs.current);
    const tip = installTooltips();
    return () => tip.remove();
  }, []);

  // after each navigation: title, focus the page heading, announce
  useEffect(() => {
    const title = titleFor(path);
    document.title = `${title} · Bloom Admin`;
    setDrawer(false);
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const h = document.querySelector<HTMLElement>('[data-page-title]') ?? document.getElementById('main');
      h?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
      announce(`${title} page`);
    }, 60);
    return () => clearTimeout(t);
  }, [path]);

  const fabItems = [
    { icon: 'monitoring', label: 'New report', onClick: () => setReport(true) },
    { icon: 'add_shopping_cart', label: 'New order', onClick: () => navigate('/orders?new=1') },
    { icon: 'inventory_2', label: 'Add product', onClick: () => navigate('/products?new=1') },
    { icon: 'event', label: 'New event', onClick: () => navigate('/calendar?new=1') },
  ];

  const go = (to: string) => () => navigate(to);
  return (
    <ShellContext.Provider value={{ path, params, navigate, announce, openReport: () => setReport(true), query }}>
      <svg width="0" height="0" className="absolute" aria-hidden="true"><defs ref={defs} /></svg>
      <a href="#main" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <div className="flex min-h-screen">
        <NavRail expanded={expanded} onToggle={() => setExpanded(!expanded)}
          fab={<FabMenu direction="down" label="Create" items={fabItems} />}
          footer={footerNav.map(n => <RailItem key={n.to} {...n} href={n.to} active={isActive(path, n.to)} onSelect={go(n.to)} />)}>
          {mainNav.map(n => <RailItem key={n.to} {...n} href={n.to} active={isActive(path, n.to)} onSelect={go(n.to)} />)}
        </NavRail>
        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar query={query} onQuery={setQuery} onMenu={() => setDrawer(true)} drawerOpen={drawer}
            onSearch={q => navigate(`/orders${q ? `?q=${encodeURIComponent(q)}` : ''}`)} navigate={navigate} />
          <main id="main" tabIndex={-1} className="px-3 md:px-6 pb-32 md:pb-12 pt-2 max-w-[1680px] w-full outline-none">{children}</main>
        </div>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)}>
        <div className="flex items-center gap-3 px-3 py-3 mb-2">
          <Shape shape="cookie9" className="w-10 h-10" />
          <span className="headline text-xl flex-1">Bloom Admin</span>
          <IconButton icon="close" label="Close navigation" onClick={() => setDrawer(false)} />
        </div>
        <nav aria-label="Main (mobile)" className="flex flex-col gap-0.5">
          {[...mainNav, ...footerNav].map(n => (
            <a key={n.to} href={n.to} className="drawer-i sl" aria-current={isActive(path, n.to) ? 'page' : undefined} onClick={e => { e.preventDefault(); navigate(n.to); }}>
              <Icon name={n.icon} />{n.label}{n.count !== undefined && <span className="count">{n.count}</span>}
            </a>
          ))}
        </nav>
      </Drawer>
      <NavBar>
        {bottomNav.map(n => <NavBarItem key={n.to} {...n} label={n.short ?? n.label} href={n.to} active={isActive(path, n.to)} onSelect={go(n.to)} />)}
      </NavBar>
      <FabMenu className="md:hidden fixed right-4 bottom-24 z-50" id="mobileFab" items={fabItems} />
      <ReportDialog open={report} onClose={() => setReport(false)} />
      <div className="sr-only" aria-live="polite" role="status">{live}</div>
    </ShellContext.Provider>
  );
}
