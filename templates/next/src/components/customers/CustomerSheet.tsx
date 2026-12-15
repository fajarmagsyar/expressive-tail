'use client';

import { useEffect, useRef, type CSSProperties, type FormEvent } from 'react';
import { morph, shapePath } from 'expressivetail';
import type { Customer } from '../../data/customers';
import { Button, Icon, IconButton, Sheet, TONE } from '../ui';
import { money } from '../orders/util';
import { initials, shapeOf, TagPills, toneOf } from './shared';

const ago = (d: number) => (d === 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : `${Math.round(d / 30)} mo ago`);
const hashIndex = (str: string, n: number) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n; };

export function CustomerSheet({ c, open, onClose, onSaveNote, navigate }: {
  c: Customer & { note: string } | null; open: boolean; onClose: () => void; onSaveNote: (note: string) => void; navigate: (to: string) => void;
}) {
  const shapeEl = useRef<SVGPathElement>(null);
  // header avatar morphs circle → the customer's shape each time the sheet opens
  useEffect(() => {
    if (!open || !c || !shapeEl.current) return;
    const m = morph(shapeEl.current, { shape: 'circle', r: 24 });
    const t = setTimeout(() => m.to(shapeOf(c)), 180);
    return () => { clearTimeout(t); m.destroy(); };
  }, [open, c?.id]);

  if (!c) return <Sheet open={open} onClose={onClose} labelledBy="csName"><span /></Sheet>;
  const tone = toneOf(c);
  const recent = Array.from({ length: Math.min(3, c.orders) }, (_, i) => ({ id: '#' + (10470 - i * 7 - hashIndex(c.name, 6)), amount: Math.round(c.spent / c.orders * (0.7 + i * 0.25)), days: c.lastSeenDays + i * 12 }));
  const go = (to: string) => (e: { preventDefault: () => void }) => { e.preventDefault(); navigate(to); };
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); onSaveNote(String(new FormData(e.currentTarget).get('note') ?? '')); };

  return (
    <Sheet open={open} onClose={onClose} labelledBy="csName">
      <div className="relative p-6 pb-8 rounded-b-[var(--r-xl)] overflow-hidden" style={{ background: TONE[tone].fill, color: TONE[tone].ink }}>
        <svg viewBox="0 0 200 200" className="absolute -right-10 -top-10 w-56 h-56 opacity-40" aria-hidden="true"><path className="spin-slow" d={shapePath('burst12', 100, 100, 100)} fill={TONE[tone].strong} /></svg>
        <IconButton icon="close" label="Close profile" size="md" data-tip="Close" className="absolute right-4 top-4 text-current!" onClick={onClose} />
        <svg viewBox="0 0 48 48" className="relative w-24 h-24" aria-hidden="true">
          <path ref={shapeEl} d={shapePath(shapeOf(c))} fill={TONE[tone].strong} />
          <text x="24" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill={`var(--md-on-${tone})`}>{initials(c.name)}</text>
        </svg>
        <h2 id="csName" className="relative display text-[34px] mt-4">{c.name}</h2>
        <p className="relative text-sm opacity-80 mt-1">{c.city} · customer for {c.sinceDays < 30 ? c.sinceDays + ' days' : Math.round(c.sinceDays / 30) + ' months'}</p>
        <div className="relative flex flex-wrap gap-1.5 mt-3"><TagPills tags={c.tags} /></div>
      </div>
      <div className="p-6 flex flex-col gap-6">
        <div className="flex gap-2">
          <a className="btn btn-sm v-filled sl spring flex-1" href={`mailto:${c.email}`}><Icon name="mail" />Email</a>
          <a className="btn btn-sm v-tonal sl spring flex-1" href="/messages" onClick={go('/messages')}><Icon name="chat" />Message</a>
          <a className="ibtn v-tonal sl spring" href={`tel:${c.phone.replace(/\s/g, '')}`} aria-label={`Call ${c.name}`} data-tip="Call"><Icon name="call" /></a>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          {([['Orders', c.orders], ['Lifetime', money(c.spent)], ['Avg. order', money(Math.round(c.spent / c.orders))]] as [string, string | number][]).map(([k, v]) => (
            <div key={k} className="rounded-lg bg-surface-container p-4 min-w-0"><dt className="text-xs text-on-surface-variant">{k}</dt><dd className="headline text-xl tabular-nums truncate">{v}</dd></div>
          ))}
        </dl>
        <section aria-labelledby="csRecentH">
          <h3 id="csRecentH" className="label-caps mb-2">Recent orders</h3>
          <ul className="xlist">
            {recent.map(o => (
              <li key={o.id}>
                <a href={`/orders?q=${encodeURIComponent(o.id)}`} onClick={go(`/orders?q=${encodeURIComponent(o.id)}`)} className="flex items-center gap-3 p-3 bg-surface-container-lowest hover:bg-surface-container rounded-[inherit]">
                  <Icon name="receipt_long" className="text-on-surface-variant" />
                  <span className="flex-1 min-w-0"><span className="font-medium block">{o.id}</span><span className="text-xs text-on-surface-variant">{ago(o.days)}</span></span>
                  <span className="font-bold tabular-nums">{money(o.amount)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="csContactH">
          <h3 id="csContactH" className="label-caps mb-2">Contact</h3>
          <p className="text-sm flex items-center gap-2"><Icon name="mail" className="text-[18px] text-on-surface-variant" />{c.email}</p>
          <p className="text-sm flex items-center gap-2 mt-1"><Icon name="call" className="text-[18px] text-on-surface-variant" />{c.phone}</p>
        </section>
        <form key={c.id} className="flex flex-col gap-2" onSubmit={save}>
          <label className="tf outlined" style={{ '--tf-bg': 'var(--md-surface-container-low)' } as CSSProperties}><textarea rows={3} placeholder=" " name="note" defaultValue={c.note} /><span>Private note</span></label>
          <Button type="submit" variant="tonal" icon="save" className="self-end">Save note</Button>
        </form>
      </div>
    </Sheet>
  );
}
