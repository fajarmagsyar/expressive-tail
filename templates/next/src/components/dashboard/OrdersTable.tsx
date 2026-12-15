'use client';

import { useRef, useState } from 'react';
import { orders as seed, statusMeta, type Order, type OrderStatus } from '../../data/dashboard';
import { cn } from '../../lib/cn';
import { useEnter } from '../../lib/hooks';
import { leave } from '../../lib/motion';
import { Avatar, Button, Checkbox, Chip, IconButton, StatusPill, useSnackbar } from '../ui';

type Filter = 'all' | OrderStatus;
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' },
  { value: 'shipped', label: 'Shipped' }, { value: 'refunded', label: 'Refunded' },
];
const money = (v: number) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Row({ o, index, animate, selected, hidden, onToggle }: { o: Order; index: number; animate: boolean; selected: boolean; hidden: boolean; onToggle: (on: boolean) => void }) {
  const ref = useEnter<HTMLDivElement>(index, animate);
  const snack = useSnackbar();
  const st = statusMeta[o.status];
  return (
    <div ref={ref} data-id={o.id} data-selected={selected || undefined} style={hidden ? { display: 'none' } : undefined}
      className="order-row spring grid grid-cols-[40px_1fr_auto] md:grid-cols-[40px_1.6fr_1.4fr_1fr_0.9fr_110px_40px] items-center gap-3 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container">
      <Checkbox label={`Select ${o.id}`} checked={selected} onChange={e => onToggle(e.target.checked)} />
      <div className="flex items-center gap-3 min-w-0">
        <Avatar name={o.customer} shape={o.shape} tone={o.tone} />
        <div className="min-w-0"><div className="font-semibold truncate">{o.customer}</div><div className="text-xs text-on-surface-variant truncate">{o.id}<span className="md:hidden"> · {o.product}</span></div></div>
      </div>
      <div className="hidden md:block truncate text-sm">{o.product}</div>
      <div className="hidden md:block text-sm text-on-surface-variant">{o.date}</div>
      <div className="hidden md:block text-right font-bold tabular-nums">{money(o.amount)}</div>
      <div className="hidden md:block"><StatusPill status={st.cls}>{st.label}</StatusPill></div>
      <div className="md:hidden flex flex-col items-end gap-1"><span className="font-bold tabular-nums">{money(o.amount)}</span><StatusPill status={st.cls}>{st.label}</StatusPill></div>
      <IconButton icon="more_horiz" label="Actions" className="hidden md:inline-grid" onClick={() => snack(`Actions for ${o.id}`)} />
    </div>
  );
}

export function OrdersTable({ query = '' }: { query?: string }) {
  const snack = useSnackbar();
  const [orders, setOrders] = useState<Order[]>(() => seed.map(o => ({ ...o })));
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [epoch, setEpoch] = useState(0); // bump → rows remount and replay their enter animation
  const [animate, setAnimate] = useState(true);
  const rows = useRef<HTMLDivElement>(null);

  const visible = orders.filter(o => filter === 'all' || o.status === filter);
  const q = query.trim().toLowerCase();
  const matches = (o: Order) => !q || [o.customer, o.id, o.product, o.date, statusMeta[o.status].label].join(' ').toLowerCase().includes(q);
  const allOn = visible.length > 0 && visible.every(o => selected.has(o.id));
  const someOn = !allOn && visible.some(o => selected.has(o.id));
  const n = selected.size;

  const toggle = (id: string, on: boolean) => setSelected(s => { const x = new Set(s); if (on) x.add(id); else x.delete(id); return x; });
  const toggleAll = (on: boolean) => setSelected(s => { const x = new Set(s); visible.forEach(o => (on ? x.add(o.id) : x.delete(o.id))); return x; });
  const replay = (anim: boolean) => { setAnimate(anim); setEpoch(e => e + 1); };

  const markShipped = () => {
    const ids = [...selected];
    setOrders(os => os.map(o => (selected.has(o.id) ? { ...o, status: 'shipped' } : o)));
    setSelected(new Set());
    setAnimate(false);
    snack(`${ids.length} order${ids.length > 1 ? 's' : ''} marked as shipped`);
  };
  const remove = async () => {
    const ids = [...selected];
    const backup = orders;
    const els = [...(rows.current?.querySelectorAll<HTMLElement>('.order-row') ?? [])].filter(r => ids.includes(r.dataset.id!));
    await Promise.all(els.map(leave));
    setOrders(os => os.filter(o => !ids.includes(o.id)));
    setSelected(new Set());
    replay(false);
    snack(`${ids.length} order${ids.length > 1 ? 's' : ''} deleted`, 'Undo', () => { setOrders(backup); replay(true); });
  };

  return (
    <section className="card sm:col-span-2 lg:col-span-8 lg:row-span-2 bg-surface-container-low p-5 sm:p-7 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="headline text-2xl">Recent orders</h2>
          <div className="text-sm text-on-surface-variant mt-1">248 orders this month</div>
        </div>
        <Button variant="tonal" trailingIcon="arrow_forward" onClick={() => snack('Opening all orders')}>View all</Button>
      </div>
      <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Filter by status">
        {FILTERS.map(f => <Chip key={f.value} selected={filter === f.value} onClick={() => { setFilter(f.value); replay(true); }}>{f.label}</Chip>)}
      </div>
      <div className="hidden md:grid grid-cols-[40px_1.6fr_1.4fr_1fr_0.9fr_110px_40px] items-center gap-3 px-3 mt-5 mb-2 label-caps">
        <Checkbox label="Select all" checked={allOn} indeterminate={someOn} onChange={e => toggleAll(e.target.checked)} />
        <span>Customer</span><span>Product</span><span>Date</span><span className="text-right">Amount</span><span>Status</span><span />
      </div>
      <div ref={rows} className="xlist mt-3 md:mt-0">
        {visible.length ? visible.map((o, i) => (
          <Row key={`${epoch}-${o.id}`} o={o} index={i} animate={animate} selected={selected.has(o.id)} hidden={!matches(o)} onToggle={on => toggle(o.id, on)} />
        )) : <div className="p-10 text-center text-on-surface-variant bg-surface-container-lowest">No {filter} orders 🌸</div>}
      </div>
      <div className="flex items-center justify-between mt-auto pt-5 text-sm text-on-surface-variant">
        <span>Showing {visible.length} of 248</span>
        <div className="flex items-center gap-1">
          <IconButton icon="chevron_left" label="Previous page" />
          <button type="button" className="ibtn v-toggle sl spring" aria-pressed="true">1</button>
          <button type="button" className="ibtn v-standard sl spring">2</button>
          <button type="button" className="ibtn v-standard sl spring">3</button>
          <IconButton icon="chevron_right" label="Next page" />
        </div>
      </div>

      {/* floating selection toolbar */}
      <div className={cn('fixed left-1/2 bottom-24 md:bottom-8 z-50 -translate-x-1/2 transition-[translate,opacity,scale] duration-(--sd) ease-spring', !n && 'translate-y-[160%] opacity-0 pointer-events-none')} aria-hidden={!n}>
        <div className="toolbar vibrant pl-5 gap-2">
          <span className="font-semibold mr-1 sm:mr-2 whitespace-nowrap">{n}<span className="hidden sm:inline"> selected</span></span>
          <button type="button" className="btn btn-sm v-filled sl spring" onClick={markShipped}><span className="ms">local_shipping</span><span className="hidden sm:inline">Mark shipped</span></button>
          <IconButton icon="print" label="Print" size="md" className="text-on-primary-container!" onClick={() => snack('Sending to printer')} />
          <IconButton icon="delete" label="Delete" size="md" className="text-on-primary-container!" onClick={remove} />
          <IconButton icon="close" label="Clear selection" size="md" className="text-on-primary-container!" onClick={() => setSelected(new Set())} />
        </div>
      </div>
    </section>
  );
}
