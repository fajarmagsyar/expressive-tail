import type { ReactNode } from 'react';
import { ClientShell } from '../_shell/ClientShell';

/** Every app page shares the rail, top bar, bottom nav, FAB menu and snackbar. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
