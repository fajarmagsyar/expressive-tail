export interface NavEntry { to: string; icon: string; label: string; short?: string; badge?: number | 'dot'; count?: number }

export const mainNav: NavEntry[] = [
  { to: '/', icon: 'space_dashboard', label: 'Dashboard', short: 'Home' },
  { to: '/analytics', icon: 'monitoring', label: 'Analytics' },
  { to: '/orders', icon: 'receipt_long', label: 'Orders', badge: 12, count: 12 },
  { to: '/products', icon: 'inventory_2', label: 'Products' },
  { to: '/customers', icon: 'group', label: 'Customers' },
  { to: '/messages', icon: 'forum', label: 'Messages', badge: 'dot', count: 3 },
  { to: '/calendar', icon: 'calendar_month', label: 'Calendar' },
  { to: '/tasks', icon: 'task_alt', label: 'Tasks' },
];
export const footerNav: NavEntry[] = [
  { to: '/components', icon: 'widgets', label: 'Components' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
  { to: '/help', icon: 'help', label: 'Help' },
];
/** Items shown in the mobile bottom bar. */
export const bottomNav = ['/', '/orders', '/messages', '/calendar'].map(p => mainNav.find(n => n.to === p)!);

export const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));

const TITLES: Record<string, string> = { '/signin': 'Sign in' };
/** Document title for a path ('Page not found' for unknown paths). */
export const titleFor = (path: string) =>
  TITLES[path] ?? [...mainNav, ...footerNav].find(n => isActive(path, n.to))?.label ?? 'Page not found';
