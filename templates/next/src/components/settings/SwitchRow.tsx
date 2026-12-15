'use client';

import type { ChangeEvent } from 'react';
import { Switch } from '../ui';

/** Switch with a visible label + description wired by id (used inside an `.xlist`). */
export function SwitchRow({ id, label, desc, checked, defaultChecked, onChange }: {
  id: string; label: string; desc: string; checked?: boolean; defaultChecked?: boolean; onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center gap-4 px-4 py-3.5 bg-surface-container-lowest">
      <div className="flex-1 min-w-0">
        <div className="font-semibold" id={`${id}-l`}>{label}</div>
        <div className="text-sm text-on-surface-variant" id={`${id}-d`}>{desc}</div>
      </div>
      <Switch id={id} checked={checked} defaultChecked={defaultChecked} onChange={onChange} aria-labelledby={`${id}-l`} aria-describedby={`${id}-d`} />
    </div>
  );
}
