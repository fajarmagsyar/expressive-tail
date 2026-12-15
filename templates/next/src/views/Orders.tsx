'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { shapePath } from 'expressivetail';
import { buildOrders, catalog, SEED_NOW, statusMeta, type FullOrder, type OrderStatus } from '../data/orders';
import { useShell } from '../components/layout/ShellContext';
import { Avatar, Button, Checkbox, Chip, Dialog, Icon, IconButton, PageHeader, StatusPill, Switch, TextField, useSnackbar } from '../components/ui';
import { ModalDialog } from '../components/orders/ModalDialog';
import { OrderSheet } from '../components/orders/OrderSheet';
import { PopMenu, PopMenuItem, PopMenuRadio, useMenu } from '../components/orders/PopMenu';
import { Segmented } from '../components/orders/Segmented';
import { money, useBodyClass } from '../components/orders/util';
import { cn } from '../lib/cn';
import { enter, leave } from '../lib/motion';

type Filter = 'all' | OrderStatus;
type SortKey = 'customer' | 'date' | 'amount' | 'status';
const FILTERS: Filter[] = ['all', 'paid', 'pending', 'shipped', 'refunded'];
const STATUS_ORDER: Record<OrderStatus, number> = { pending: 0, paid: 1, shipped: 2, refunded: 3 };
const COLS = 'md:grid-cols-[40px_minmax(0,1.7fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,.9fr)_116px_40px]';
const SORT_CSS = `
  .sortbtn { display: inline-flex; align-items: center; gap: 2px; text-transform: inherit; letter-spacing: inherit; font: inherit; color: inherit; border-radius: 8px; padding: 4px 6px; margin: -4px -6px; }
  .sortbtn:hover { color: var(--md-on-surface); background: var(--md-surface-container-high); }
  .sortbtn .ms { font-size: 18px; width: 18px; }
  [aria-sort="ascending"] .sortbtn, [aria-sort="descending"] .sortbtn { color: var(--md-primary); }`;

/** Relative date label; needs the client clock, so it is blank until mounted. */
const fmtDate = (d: Date, now: number | null) => {
  if (now === null) return '';
  const days = Math.floor((now - d.getTime()) / 864e5);
  if (days === 0) return 'Today, ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const validStatus = (s: string | null): Filter => (s && s in statusMeta ? (s as OrderStatus) : 'all');

export default function Orders() {
  const { params, navigate, announce } = useShell();
  const snack = useSnackbar();
  const pStatus = params.get('status'), pQ = params.get('q') ?? '', pNew = params.get('new');

  const [orders, setOrders] = useState<FullOrder[]>(() => buildOrders(SEED_NOW));
  const [now, setNow] = useState<number | null>(null);
  const [status, setStatus] = useState<Filter>(() => validStatus(pStatus));
  const [search, setSearch] = useState(pQ);
  const [q, setQ] = useState(pQ.trim().toLowerCase());
  const [days, setDays] = useState(0);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'date', dir: -1 });
  const [page, setPage] = useState(0);
  const [per, setPer] = useState(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tick, setTick] = useState(0); // bump → replay row enter animation
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [qty, setQty] = useState('1');
  const rowsRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const exportMenu = useMenu();
  const perMenu = useMenu();

  // dates are generated relative to the client clock after mount (SSR renders a fixed seed)
  useEffect(() => { const t = Date.now(); setNow(t); setOrders(buildOrders(t)); }, []);

  // deep links: ?status= ?q= ?new=1 (also when they change while this page is open)
  const firstParams = useRef(true);
  useEffect(() => {
    if (firstParams.current) { firstParams.current = false; return; }
    setStatus(validStatus(pStatus)); setSearch(pQ); setQ(pQ.trim().toLowerCase()); setPage(0);
  }, [pStatus, pQ]);
  useEffect(() => {
    if (pNew !== '1') return;
    const t = setTimeout(() => setNewOpen(true), 80);
    return () => clearTimeout(t);
  }, [pNew]);

  // debounced search
  useEffect(() => {
    const t = setTimeout(() => { const v = search.trim().toLowerCase(); if (v !== q) { setQ(v); setPage(0); } }, 120);
    return () => clearTimeout(t);
  }, [search]);

  const list = useMemo(() => {
    const cutoff = days && now ? now - days * 864e5 : 0;
    const r = orders.filter(o =>
      (status === 'all' || o.status === status) &&
      o.date.getTime() >= cutoff &&
      (!q || `${o.id} ${o.customer} ${o.email} ${o.items.map(i => i.name).join(' ')}`.toLowerCase().includes(q)));
    const { key: k, dir: d } = sort;
    return r.sort((a, b) => d * (k === 'customer' ? a.customer.localeCompare(b.customer) : k === 'amount' ? a.amount - b.amount : k === 'status' ? STATUS_ORDER[a.status] - STATUS_ORDER[b.status] : a.date.getTime() - b.date.getTime()));
  }, [orders, status, q, days, now, sort]);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const pg = Math.min(page, pages - 1);
  const slice = list.slice(pg * per, (pg + 1) * per);
  const from = list.length ? pg * per + 1 : 0;
  const nums: (number | '…')[] = [];
  for (let i = 0; i < pages; i++) if (pages <= 5 || Math.abs(i - pg) <= 1 || i === 0 || i === pages - 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');

  useEffect(() => { [...(rowsRef.current?.children ?? [])].forEach((r, i) => enter(r, i)); }, [status, q, days, sort, pg, per, tick]);

  const count = (s: Filter) => orders.filter(o => s === 'all' || o.status === s).length;
  const n = selected.size, plural = n > 1 ? 's' : '';
  const pageIds = slice.map(o => o.id);
  const allOn = pageIds.length > 0 && pageIds.every(i => selected.has(i));
  const someOn = !allOn && pageIds.some(i => selected.has(i));
  useBodyClass('has-selection', n > 0);

  const toggle = (id: string, on: boolean) => setSelected(s => { const x = new Set(s); if (on) x.add(id); else x.delete(id); return x; });
  const toggleAll = (on: boolean) => setSelected(s => { const x = new Set(s); pageIds.forEach(i => (on ? x.add(i) : x.delete(i))); return x; });
  const sortBy = (k: SortKey) => {
    const dir: 1 | -1 = sort.key === k ? (-sort.dir as 1 | -1) : (k === 'customer' || k === 'status' ? 1 : -1);
    setSort({ key: k, dir });
    announce(`Sorted by ${k}, ${dir > 0 ? 'ascending' : 'descending'}`);
  };
  const reset = () => { setStatus('all'); setQ(''); setSearch(''); setDays(0); setPage(0); };

  /* bulk actions */
  const bulkShip = () => {
    setOrders(os => os.map(o => (selected.has(o.id) && o.status !== 'refunded' ? { ...o, status: 'shipped' } : o)));
    setSelected(new Set());
    snack(`${n} order${plural} marked as shipped`);
  };
  const bulkDelete = async () => {
    const ids = [...selected], backup = orders, cnt = ids.length, s = cnt > 1 ? 's' : '';
    const els = [...(rowsRef.current?.querySelectorAll<HTMLElement>('[data-id]') ?? [])].filter(r => ids.includes(r.dataset.id!));
    await Promise.all(els.map(leave));
    setOrders(os => os.filter(o => !ids.includes(o.id)));
    setSelected(new Set());
    snack(`${cnt} order${s} deleted`, 'Undo', () => { setOrders(backup); setTick(t => t + 1); });
  };

  /* sheet + refund */
  const current = orders.find(o => o.id === sheetId) ?? null;
  const openSheet = (id: string) => { setSheetId(id); setSheetOpen(true); };
  const closeTop = () => (refundOpen ? setRefundOpen(false) : setSheetOpen(false));
  const shipCurrent = () => {
    if (!current) return;
    setOrders(os => os.map(o => (o.id === current.id ? { ...o, status: 'shipped' } : o)));
    setSheetOpen(false);
    snack(`${current.id} marked as shipped`);
  };
  const confirmRefund = () => {
    if (!current) return;
    setOrders(os => os.map(o => (o.id === current.id ? { ...o, status: 'refunded' } : o)));
    setRefundOpen(false);
    later(() => setSheetOpen(false), 0); // close the dialog first so focus unwinds in order
    snack(`Refunded ${money(current.amount, 2)} for ${current.id}`);
  };

  /* new order */
  const submitNew = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const p = catalog.find(c => c.name === f.get('product')) ?? catalog[0];
    const name = String(f.get('customer')).trim();
    const id = '#' + (Math.max(...orders.map(o => +o.id.slice(1))) + 1);
    const q2 = +qty, subtotal = p.price * q2;
    const order: FullOrder = {
      id, customer: name, email: String(f.get('email') || `${name.split(' ')[0].toLowerCase()}@mail.com`), city: '—',
      items: [{ ...p, qty: q2 }], subtotal, shipping: 0, amount: subtotal, status: f.get('paid') ? 'paid' : 'pending',
      date: new Date(), payment: 'Manual', shape: 'flower8', tone: 'tertiary',
    };
    setOrders(os => [order, ...os]);
    setNow(order.date.getTime()); // keep relative labels ("Today, …") in step with the new order
    setNewOpen(false); form.reset();
    setStatus('all'); setSort({ key: 'date', dir: -1 }); setPage(0); setTick(t => t + 1);
    snack(`Order ${id} created for ${name}`, 'View', () => openSheet(id));
  };

  const sortHeader = (k: SortKey, label: string, right = false) => {
    const on = sort.key === k;
    return (
      <span role="columnheader" aria-sort={on ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'} className={right ? 'text-right' : undefined}>
        <button type="button" className={cn('sortbtn', right && 'ml-auto')} onClick={() => sortBy(k)}>{label}<Icon name={on ? (sort.dir > 0 ? 'arrow_upward' : 'arrow_downward') : ''} /></button>
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <style>{SORT_CSS}</style>
      <PageHeader title="Orders" sub="Track, fulfil and refund every order in one place."
        actions={<>
          <div className="split">
            <Button variant="tonal" icon="download" className="lead" onClick={() => snack('Exporting CSV…')}>Export</Button>
            <Button variant="tonal" className="trail" aria-label="More export formats" data-tip="Export formats" {...exportMenu.trigger}><Icon name="keyboard_arrow_down" /></Button>
          </div>
          <Button variant="filled" icon="add" onClick={() => setNewOpen(true)}>New order</Button>
        </>} />

      <section className="card bg-surface-container-low p-4 sm:p-7 flex flex-col" aria-label="Orders list">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {FILTERS.map(s => (
              <Chip key={s} selected={status === s} onClick={() => { setStatus(s); setPage(0); }}>
                {s === 'all' ? 'All' : statusMeta[s].label}<span className="ml-1.5 text-xs font-bold opacity-70">{count(s)}</span>
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 ml-auto w-full xl:w-auto">
            <Segmented size="sm" check label="Date range" value={String(days)} onChange={v => { setDays(+v); setPage(0); }}
              options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '0', label: 'All time' }]} />
            <label className="search h-12! flex-1 min-w-[200px] bg-surface-container-highest!">
              <Icon name="search" className="text-on-surface-variant" />
              <input type="search" placeholder="Search name, ID, product" aria-label="Search orders" value={search} onChange={e => setSearch(e.target.value)} />
            </label>
          </div>
        </div>

        <div role="table" aria-label="Orders" aria-describedby="ordCount" className="mt-5">
          <div role="rowgroup" className="hidden md:block">
            <div role="row" className={`grid ${COLS} items-center gap-3 px-3 mb-2 label-caps`}>
              <span role="columnheader"><Checkbox label="Select all on this page" checked={allOn} indeterminate={someOn} onChange={e => toggleAll(e.target.checked)} /></span>
              {sortHeader('customer', 'Customer')}
              <span role="columnheader">Items</span>
              {sortHeader('date', 'Date')}
              {sortHeader('amount', 'Amount', true)}
              {sortHeader('status', 'Status')}
              <span role="columnheader"><span className="sr-only">Open</span></span>
            </div>
          </div>
          <div role="rowgroup" ref={rowsRef} className="xlist">
            {slice.length ? slice.map(o => {
              const s = statusMeta[o.status], sel = selected.has(o.id);
              const itemsTxt = o.items.length === 1 ? o.items[0].name : `${o.items[0].name} +${o.items.length - 1}`;
              return (
                <div key={o.id} role="row" data-id={o.id} data-selected={sel || undefined}
                  className={`order-row spring cursor-pointer grid grid-cols-[40px_minmax(0,1fr)_auto] ${COLS} items-center gap-3 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container`}
                  onClick={e => { if (!(e.target as Element).closest('button, a, input, label')) openSheet(o.id); }}>
                  <span role="cell"><Checkbox label={`Select order ${o.id} from ${o.customer}`} checked={sel} onChange={e => toggle(o.id, e.target.checked)} /></span>
                  <span role="cell" className="flex items-center gap-3 min-w-0">
                    <Avatar name={o.customer} shape={o.shape} tone={o.tone} className="w-10 h-10 hidden sm:block" />
                    <span className="min-w-0">
                      <button type="button" className="font-semibold truncate block max-w-full text-left hover:underline" onClick={() => openSheet(o.id)}>{o.customer}</button>
                      <span className="text-xs text-on-surface-variant truncate block">{o.id}<span className="md:hidden"> · {fmtDate(o.date, now)}</span></span>
                    </span>
                  </span>
                  <span role="cell" className="hidden md:block truncate text-sm">{itemsTxt}</span>
                  <span role="cell" className="hidden md:block text-sm text-on-surface-variant">{fmtDate(o.date, now)}</span>
                  <span role="cell" className="hidden md:block text-right font-bold tabular-nums">{money(o.amount, 2)}</span>
                  <span role="cell" className="hidden md:block"><StatusPill status={s.cls}>{s.label}</StatusPill></span>
                  <span role="cell" className="md:hidden flex flex-col items-end gap-1"><span className="font-bold tabular-nums">{money(o.amount, 2)}</span><StatusPill status={s.cls}>{s.label}</StatusPill></span>
                  <span role="cell" className="hidden md:block"><IconButton icon="chevron_right" label={`Open order ${o.id}`} data-tip="Details" onClick={() => openSheet(o.id)} /></span>
                </div>
              );
            }) : (
              <div role="row" className="bg-surface-container-lowest py-14 px-6 flex flex-col items-center text-center gap-3">
                <span role="cell" className="contents">
                  <svg viewBox="0 0 48 48" className="w-24 h-24 spin-slow" aria-hidden="true"><path d={shapePath('flower8')} fill="var(--md-primary-container)" /></svg>
                  <span className="headline text-xl">No orders match</span>
                  <span className="text-on-surface-variant text-sm">Try another status, date range or search.</span>
                  <Button variant="tonal" icon="filter_alt_off" className="mt-2" onClick={reset}>Clear filters</Button>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 text-sm text-on-surface-variant">
          <div className="flex items-center gap-2">
            <span id="ppLabel">Rows per page</span>
            <Button size="xs" variant="outlined" aria-describedby="ppLabel" {...perMenu.trigger}><span>{per}</span><Icon name="arrow_drop_down" /></Button>
          </div>
          <span id="ordCount" aria-live="polite">{from}–{pg * per + slice.length} of {list.length}</span>
          <div className="flex items-center gap-1">
            <IconButton icon="chevron_left" label="Previous page" data-tip="Previous page" disabled={pg === 0} onClick={() => setPage(pg - 1)} />
            <div className="flex items-center gap-1">
              {nums.map((i, k) => i === '…' ? <span key={`e${k}`} className="px-1" aria-hidden="true">…</span> : (
                <button key={i} type="button" className={cn('ibtn sl spring', i === pg ? 'v-toggle' : 'v-standard')} aria-pressed={i === pg ? true : undefined}
                  aria-current={i === pg ? 'page' : undefined} aria-label={`Page ${i + 1}`} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
            </div>
            <IconButton icon="chevron_right" label="Next page" data-tip="Next page" disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)} />
          </div>
        </div>
      </section>

      <PopMenu menu={exportMenu.menu} label="Export formats" placement="bottom-end">
        <PopMenuItem icon="table_view" onClick={() => snack('Exporting CSV…')}>CSV spreadsheet</PopMenuItem>
        <PopMenuItem icon="picture_as_pdf" onClick={() => snack('Rendering PDF…')}>PDF report</PopMenuItem>
        <PopMenuItem icon="send" onClick={() => snack('Sent to accounting')}>Send to accounting</PopMenuItem>
      </PopMenu>
      <PopMenu menu={perMenu.menu} label="Rows per page" placement="top-start" className="min-w-[120px]!">
        {[10, 20, 50].map(x => <PopMenuRadio key={x} checked={per === x} onClick={() => { setPer(x); setPage(0); }}>{x} rows</PopMenuRadio>)}
      </PopMenu>

      {/* bulk toolbar */}
      <div role="region" aria-label="Bulk actions" inert={!n}
        className={cn('fixed left-1/2 bottom-24 md:bottom-8 z-50 -translate-x-1/2 transition-[translate,opacity] duration-(--sd) ease-spring', !n && 'translate-y-[160%] opacity-0 pointer-events-none')}>
        <div className="toolbar vibrant pl-5 gap-1 sm:gap-2">
          <span className="font-semibold mr-1 sm:mr-2 whitespace-nowrap"><span>{n}</span><span className="hidden sm:inline"> selected</span></span>
          <Button variant="filled" icon="local_shipping" onClick={bulkShip}><span className="hidden sm:inline">Mark shipped</span><span className="sr-only sm:hidden">Mark shipped</span></Button>
          <IconButton icon="print" label="Print packing slips" size="md" data-tip="Print slips" className="text-on-primary-container!" onClick={() => snack(`Printing ${n} packing slip${plural}`)} />
          <IconButton icon="delete" label="Delete selected" size="md" data-tip="Delete" className="text-on-primary-container!" onClick={bulkDelete} />
          <IconButton icon="close" label="Clear selection" size="md" data-tip="Clear" className="text-on-primary-container!" onClick={() => setSelected(new Set())} />
        </div>
      </div>

      <OrderSheet order={current} open={sheetOpen} onClose={closeTop} navigate={navigate}
        onShip={shipCurrent} onRefund={() => setRefundOpen(true)} onPrint={() => snack('Sending invoice to printer')} />

      <ModalDialog open={refundOpen} onClose={() => setRefundOpen(false)} role="alertdialog" labelledBy="rfTitle" describedBy="rfDesc" scrim={false}
        initial={el => el.querySelector<HTMLElement>('[data-close]')} className="w-[min(440px,calc(100vw-32px))]!">
        <svg viewBox="0 0 48 48" className="w-14 h-14" aria-hidden="true"><path d={shapePath('softBurst')} fill="var(--md-error-container)" /></svg>
        <h2 id="rfTitle" className="headline text-2xl mt-4">Refund this order?</h2>
        <p id="rfDesc" className="text-on-surface-variant mt-2">The customer gets <b>{current ? money(current.amount, 2) : ''}</b> back on their original payment method. This can’t be undone.</p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="text" data-close onClick={() => setRefundOpen(false)}>Cancel</Button>
          <button type="button" className="btn btn-sm sl spring bg-error text-on-error" onClick={confirmRefund}><Icon name="undo" />Refund</button>
        </div>
      </ModalDialog>

      <Dialog open={newOpen} onClose={() => setNewOpen(false)} title="New order" description="Create a manual order, e.g. for a phone sale." shapes={['clover4']} shapeFill="var(--md-tertiary-container)">
        <form className="mt-6 flex flex-col gap-4" onSubmit={submitNew}>
          <TextField name="customer" label="Customer name" required autoComplete="name" />
          <TextField name="email" type="email" label="Email (optional)" autoComplete="email" />
          <label className="tf filled">
            <select name="product" aria-label="Product">{catalog.map(p => <option key={p.name} value={p.name}>{p.name} · {money(p.price, 2)}</option>)}</select>
            <span>Product</span>
          </label>
          <div>
            <div className="label-caps mb-2" id="noQtyL">Quantity</div>
            <Segmented check labelledBy="noQtyL" value={qty} onChange={setQty} options={['1', '2', '3', '4'].map(v => ({ value: v, label: v }))} />
          </div>
          <label className="flex items-center justify-between gap-4 py-1">
            <span><span className="font-semibold block">Mark as paid</span><span className="text-xs text-on-surface-variant">Payment collected outside the store</span></span>
            <Switch as="span" name="paid" defaultChecked />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="text" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button type="submit" variant="filled" icon="add_shopping_cart">Create order</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
