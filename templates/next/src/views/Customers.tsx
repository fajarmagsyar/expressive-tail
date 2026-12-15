'use client';

import { useEffect, useRef, useState } from 'react';
import { shapePath } from 'expressivetail';
import { customers as SEED, segments, type Customer, type Segment } from '../data/customers';
import { useShell } from '../components/layout/ShellContext';
import { Button, Chip, Icon, PageHeader, useSnackbar } from '../components/ui';
import { CustomerSheet } from '../components/customers/CustomerSheet';
import { BigAvatar, TagPills } from '../components/customers/shared';
import { StatRing } from '../components/customers/StatRing';
import { Segmented } from '../components/orders/Segmented';
import { money } from '../components/orders/util';
import { enter } from '../lib/motion';

type Row = Customer & { note: string };
type View = 'grid' | 'list';
const STATS = [
  { id: 'stTotal', label: 'Total customers', value: '2,481', sub: '68% active this quarter', v: 0.68, color: 'primary', bg: 'bg-primary-container text-on-primary-container' },
  { id: 'stNew', label: 'New this month', value: '184', sub: '74% of the 250 goal', v: 0.74, color: 'tertiary', bg: 'bg-tertiary-container text-on-tertiary-container' },
  { id: 'stRisk', label: 'Churn risk', value: '6.2%', sub: '154 people haven’t returned in 50+ days', v: 0.062, color: 'secondary', bg: 'bg-secondary-container text-on-secondary-container' },
];

function CardItem({ c, onOpen }: { c: Row; onOpen: () => void }) {
  return (
    <article className="relative rounded-xl bg-surface-container-lowest p-5 flex flex-col gap-4 spring hover:bg-surface-container group focus-within:outline-3 focus-within:outline-secondary">
      <div className="flex items-start gap-4">
        <BigAvatar c={c} />
        <div className="min-w-0 pt-1">
          <h3 className="headline text-lg leading-tight"><button type="button" className="text-left after:absolute after:inset-0 after:rounded-[inherit] outline-none" onClick={onOpen}>{c.name}</button></h3>
          <p className="text-sm text-on-surface-variant truncate">{c.city}</p>
          <div className="flex flex-wrap gap-1.5 mt-2"><TagPills tags={c.tags} /></div>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 mt-auto">
        <div className="rounded-md bg-surface-container p-3 min-w-0"><dt className="text-xs text-on-surface-variant">Orders</dt><dd className="font-bold tabular-nums">{c.orders}</dd></div>
        <div className="rounded-md bg-surface-container p-3 min-w-0"><dt className="text-xs text-on-surface-variant">Spent</dt><dd className="font-bold tabular-nums truncate">{money(c.spent)}</dd></div>
        <div className="rounded-md bg-surface-container p-3 min-w-0"><dt className="text-xs text-on-surface-variant">Seen</dt><dd className="font-bold truncate">{c.lastSeenDays < 30 ? c.lastSeenDays + 'd' : Math.round(c.lastSeenDays / 30) + 'mo'}<span className="sr-only"> ago</span></dd></div>
      </dl>
    </article>
  );
}

function ListItem({ c, onOpen }: { c: Row; onOpen: () => void }) {
  return (
    <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1.6fr)_minmax(0,1fr)_80px_110px_minmax(0,1fr)_40px] items-center gap-3 md:gap-4 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container spring">
      <BigAvatar c={c} className="w-11 h-11" />
      <div className="min-w-0"><button type="button" className="font-semibold truncate block max-w-full text-left after:absolute after:inset-0 outline-none focus-visible:underline" onClick={onOpen}>{c.name}</button><div className="text-xs text-on-surface-variant truncate">{c.email}</div></div>
      <div className="hidden md:block text-sm truncate">{c.city}</div>
      <div className="hidden md:block text-sm tabular-nums">{c.orders} <span className="text-on-surface-variant">orders</span></div>
      <div className="text-right md:text-left font-bold tabular-nums">{money(c.spent)}</div>
      <div className="hidden md:flex flex-wrap gap-1.5">{c.tags.length ? <TagPills tags={c.tags} /> : <span className="text-xs text-on-surface-variant">—</span>}</div>
      <Icon name="chevron_right" className="text-on-surface-variant hidden md:block" />
    </div>
  );
}

export default function Customers() {
  const { navigate } = useShell();
  const snack = useSnackbar();
  const [list, setList] = useState<Row[]>(() => SEED.map(c => ({ ...c, note: '' })));
  const [seg, setSeg] = useState<'all' | Segment>('all');
  const [q, setQ] = useState('');
  const [view, setView] = useState<View>('grid');
  const [openId, setOpenId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const v = localStorage.getItem('et-cust-view'); if (v === 'grid' || v === 'list') setView(v); } catch { /* ignore */ } }, []);
  const chooseView = (v: View) => { setView(v); try { localStorage.setItem('et-cust-view', v); } catch { /* ignore */ } };

  const items = list.filter(c => (seg === 'all' || c.tags.includes(seg)) && (!q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q)));
  const count = (s: 'all' | Segment) => list.filter(c => s === 'all' || c.tags.includes(s)).length;
  useEffect(() => {
    const els = [...(wrap.current?.querySelectorAll(view === 'grid' ? 'article' : '[role="listitem"] > div') ?? [])];
    els.forEach((el, i) => i < 24 && enter(el, i));
  }, [seg, q, view]);

  const current = list.find(c => c.id === openId) ?? null;
  const open = (id: string) => { setOpenId(id); setSheetOpen(true); };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <PageHeader title="Customers" sub="Everyone who has shopped with you, and how they’re doing."
        actions={<>
          <Button variant="tonal" icon="upload" onClick={() => snack('Import started: we’ll email you when it’s done')}>Import</Button>
          <Button variant="filled" icon="person_add" onClick={() => snack('Invite link copied')}>Add customer</Button>
        </>} />

      {STATS.map((s, i) => (
        <section key={s.id} className={`card ${s.bg} p-6 flex items-center gap-5 @container`} aria-labelledby={`${s.id}L`}>
          <div className="relative w-24 h-24 flex-none">
            <StatRing value={s.v} color={s.color} labelledBy={`${s.id}L`} delay={200 + i * 120} />
            <span className="absolute inset-0 grid place-items-center text-sm font-bold" aria-hidden="true">{Math.round(s.v * 100)}%</span>
          </div>
          <div className="min-w-0">
            <h2 id={`${s.id}L`} className="text-sm font-semibold opacity-80">{s.label}</h2>
            <div className="display text-[clamp(30px,16cqi,48px)] tabular-nums">{s.value}</div>
            <p className="text-xs opacity-75 mt-1">{s.sub}</p>
          </div>
        </section>
      ))}

      <section className="card sm:col-span-3 bg-surface-container-low p-4 sm:p-7" aria-label="Customer list">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Segment">
            {(['all', 'vip', 'new', 'risk'] as const).map(s => (
              <Chip key={s} selected={seg === s} onClick={() => setSeg(s)}>
                {s === 'all' ? 'All' : segments[s].label}<span className="ml-1.5 text-xs font-bold opacity-70">{count(s)}</span>
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto w-full lg:w-auto">
            <label className="search h-12! flex-1 min-w-0 lg:w-72 bg-surface-container-highest!">
              <Icon name="search" className="text-on-surface-variant" />
              <input type="search" placeholder="Search customers" aria-label="Search customers" onChange={e => setQ(e.target.value.toLowerCase())} />
            </label>
            <Segmented label="Layout" value={view} onChange={chooseView} buttonClassName="px-3!"
              options={[{ value: 'grid', icon: 'grid_view', ariaLabel: 'Grid view', tip: 'Grid' }, { value: 'list', icon: 'view_list', ariaLabel: 'List view', tip: 'List' }]} />
          </div>
        </div>
        <p className="text-sm text-on-surface-variant mt-4" aria-live="polite">{items.length} customer{items.length === 1 ? '' : 's'}</p>
        {items.length ? (
          <div ref={wrap} role="list" className={view === 'grid' ? 'mt-3 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))]' : 'mt-3 xlist'}>
            {items.map(c => (
              <div key={c.id} role="listitem" className="contents">
                {view === 'grid' ? <CardItem c={c} onOpen={() => open(c.id)} /> : <ListItem c={c} onOpen={() => open(c.id)} />}
              </div>
            ))}
          </div>
        ) : (
          <div ref={wrap} className="mt-3">
            <div className="rounded-xl bg-surface-container-lowest py-14 flex flex-col items-center gap-3 text-center">
              <svg viewBox="0 0 48 48" className="w-24 h-24 spin-slow" aria-hidden="true"><path d={shapePath('clover8')} fill="var(--md-tertiary-container)" /></svg>
              <span className="headline text-xl">Nobody here yet</span><span className="text-sm text-on-surface-variant">Try another segment or search.</span>
            </div>
          </div>
        )}
      </section>

      <CustomerSheet c={current} open={sheetOpen} onClose={() => setSheetOpen(false)} navigate={navigate}
        onSaveNote={note => { if (!current) return; setList(l => l.map(x => (x.id === current.id ? { ...x, note } : x))); snack(`Note saved for ${current.name.split(' ')[0]}`); }} />
    </div>
  );
}
