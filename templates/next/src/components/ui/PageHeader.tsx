'use client';

import type { ReactNode } from 'react';

/** Standard page header. The h1 gets `data-page-title` so the shell moves focus to it after navigation. */
export function PageHeader({ title, sub, actions, eyebrow }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="col-span-full flex flex-wrap items-end justify-between gap-4 pt-2 pb-2">
      <div className="min-w-0">
        {eyebrow && <div className="label-caps mb-2">{eyebrow}</div>}
        <h1 className="display text-[clamp(36px,4.4vw,60px)] outline-none" tabIndex={-1} data-page-title>{title}</h1>
        {sub && <p className="text-on-surface-variant mt-2">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
