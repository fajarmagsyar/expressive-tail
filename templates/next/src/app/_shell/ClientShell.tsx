'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';

/** Reports the query string; useSearchParams needs its own Suspense boundary for static rendering. */
function SearchSync({ onChange }: { onChange: (s: string) => void }) {
  const sp = useSearchParams();
  const s = sp.toString();
  useEffect(() => onChange(s ? `?${s}` : ''), [s, onChange]);
  return null;
}

/** Binds the router-agnostic AppShell to the Next.js App Router. */
export function ClientShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState('');
  return (
    <>
      <Suspense fallback={null}><SearchSync onChange={setSearch} /></Suspense>
      <AppShell path={path} search={search} navigate={to => router.push(to)}>{children}</AppShell>
    </>
  );
}
