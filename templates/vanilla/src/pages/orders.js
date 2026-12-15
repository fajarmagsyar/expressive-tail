import { shapePath, morph, wavyLinear } from 'expressivetail';
import { $, $$, esc, avatar, money, enter, leave, snack, hydrate, pageHeader, bindMenu, openModal, closeModal, announce, cb } from '../lib/ui.js';
import { orders as SEED, statusMeta, catalog } from '../data/orders.js';

export const title = 'Orders';

const fmtDate = d => {
  const days = Math.floor((Date.now() - d.getTime()) / 864e5);
  if (days === 0) return 'Today, ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const STATUS_ORDER = { pending: 0, paid: 1, shipped: 2, refunded: 3 };
const COLS = 'md:grid-cols-[40px_minmax(0,1.7fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,.9fr)_116px_40px]';

const HTML = `
<div class="grid grid-cols-1 gap-4">
  ${pageHeader({
    title: 'Orders',
    sub: 'Track, fulfil and refund every order in one place.',
    actions: `
      <div class="split">
        <button class="btn btn-sm v-tonal lead sl spring" id="exportBtn"><span class="ms" aria-hidden="true">download</span>Export</button>
        <button class="btn btn-sm v-tonal trail sl spring" id="exportMore" aria-label="More export formats" data-tip="Export formats"><span class="ms" aria-hidden="true">keyboard_arrow_down</span></button>
      </div>
      <button class="btn btn-sm v-filled sl spring" id="newOrderBtn"><span class="ms" aria-hidden="true">add</span>New order</button>`,
  })}

  <section class="card bg-surface-container-low p-4 sm:p-7 flex flex-col" aria-label="Orders list">
    <div class="flex flex-wrap items-center gap-3">
      <div id="ordFilters" class="flex flex-wrap gap-2" role="group" aria-label="Filter by status"></div>
      <div class="flex flex-wrap items-center gap-2 ml-auto w-full xl:w-auto">
        <div class="cgroup sm" id="ordRange" data-single role="group" aria-label="Date range">
          <button class="sl spring" aria-pressed="false" data-days="7">7 days</button>
          <button class="sl spring" aria-pressed="false" data-days="30">30 days</button>
          <button class="sl spring" aria-pressed="true" data-days="0"><span class="ms sel" aria-hidden="true">check</span>All time</button>
        </div>
        <label class="search h-12! flex-1 min-w-[200px] bg-surface-container-highest!">
          <span class="ms text-on-surface-variant" aria-hidden="true">search</span>
          <input id="ordSearch" type="search" placeholder="Search name, ID, product" aria-label="Search orders" />
        </label>
      </div>
    </div>

    <div role="table" aria-label="Orders" aria-describedby="ordCount" class="mt-5" id="ordTable">
      <div role="rowgroup" class="hidden md:block">
        <div role="row" class="grid ${COLS} items-center gap-3 px-3 mb-2 label-caps">
          <span role="columnheader">${cb({ label: 'Select all on this page', attrs: 'id="ordAll"' })}</span>
          <span role="columnheader" data-sort="customer" aria-sort="none"><button class="sortbtn">Customer<span class="ms" aria-hidden="true"></span></button></span>
          <span role="columnheader">Items</span>
          <span role="columnheader" data-sort="date" aria-sort="descending"><button class="sortbtn">Date<span class="ms" aria-hidden="true"></span></button></span>
          <span role="columnheader" data-sort="amount" aria-sort="none" class="text-right"><button class="sortbtn ml-auto">Amount<span class="ms" aria-hidden="true"></span></button></span>
          <span role="columnheader" data-sort="status" aria-sort="none"><button class="sortbtn">Status<span class="ms" aria-hidden="true"></span></button></span>
          <span role="columnheader"><span class="sr-only">Open</span></span>
        </div>
      </div>
      <div role="rowgroup" id="ordRows" class="xlist"></div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 mt-5 text-sm text-on-surface-variant">
      <div class="flex items-center gap-2">
        <span id="ppLabel">Rows per page</span>
        <button class="btn btn-xs v-outlined sl spring" id="ppBtn" aria-describedby="ppLabel"><span id="ppVal">10</span><span class="ms" aria-hidden="true">arrow_drop_down</span></button>
      </div>
      <span id="ordCount" aria-live="polite">—</span>
      <div class="flex items-center gap-1">
        <button class="ibtn v-standard sl spring" id="pgPrev" aria-label="Previous page" data-tip="Previous page"><span class="ms" aria-hidden="true">chevron_left</span></button>
        <div id="pgNums" class="flex items-center gap-1"></div>
        <button class="ibtn v-standard sl spring" id="pgNext" aria-label="Next page" data-tip="Next page"><span class="ms" aria-hidden="true">chevron_right</span></button>
      </div>
    </div>
  </section>
</div>

<!-- menus -->
<div class="menu" id="exportMenu" aria-label="Export formats">
  <button role="menuitem" class="sl" data-snack="Exporting CSV…"><span class="ms" aria-hidden="true">table_view</span>CSV spreadsheet</button>
  <button role="menuitem" class="sl" data-snack="Rendering PDF…"><span class="ms" aria-hidden="true">picture_as_pdf</span>PDF report</button>
  <button role="menuitem" class="sl" data-snack="Sent to accounting"><span class="ms" aria-hidden="true">send</span>Send to accounting</button>
</div>
<div class="menu min-w-[120px]!" id="ppMenu" aria-label="Rows per page">
  ${[10, 20, 50].map(n => `<button role="menuitemradio" aria-checked="${n === 10}" class="sl" data-pp="${n}"><span class="ms" aria-hidden="true">${n === 10 ? 'check' : ''}</span>${n} rows</button>`).join('')}
</div>

<!-- bulk toolbar -->
<div id="ordSelBar" role="region" aria-label="Bulk actions" inert class="fixed left-1/2 bottom-24 md:bottom-8 z-50 -translate-x-1/2 transition-[translate,opacity] duration-(--sd) ease-spring translate-y-[160%] opacity-0 pointer-events-none">
  <div class="toolbar vibrant pl-5 gap-1 sm:gap-2">
    <span class="font-semibold mr-1 sm:mr-2 whitespace-nowrap"><span id="ordSelCount">0</span><span class="hidden sm:inline"> selected</span></span>
    <button class="btn btn-sm v-filled sl spring" data-bulk="shipped"><span class="ms" aria-hidden="true">local_shipping</span><span class="hidden sm:inline">Mark shipped</span><span class="sr-only sm:hidden">Mark shipped</span></button>
    <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Print packing slips" data-tip="Print slips" data-bulk="print"><span class="ms" aria-hidden="true">print</span></button>
    <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Delete selected" data-tip="Delete" data-bulk="delete"><span class="ms" aria-hidden="true">delete</span></button>
    <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Clear selection" data-tip="Clear" id="ordSelClear"><span class="ms" aria-hidden="true">close</span></button>
  </div>
</div>

<!-- order detail sheet -->
<aside id="orderSheet" class="sheet" role="dialog" aria-modal="true" aria-labelledby="osTitle" inert></aside>

<!-- refund confirm -->
<div id="refundDlg" class="dialog w-[min(440px,calc(100vw-32px))]!" role="alertdialog" aria-modal="true" aria-labelledby="rfTitle" aria-describedby="rfDesc" inert>
  <svg viewBox="0 0 48 48" class="w-14 h-14" aria-hidden="true"><path data-shape="softBurst" fill="var(--md-error-container)"/></svg>
  <h2 id="rfTitle" class="headline text-2xl mt-4">Refund this order?</h2>
  <p id="rfDesc" class="text-on-surface-variant mt-2">The customer gets <b id="rfAmt"></b> back on their original payment method. This can’t be undone.</p>
  <div class="flex justify-end gap-2 mt-6">
    <button class="btn btn-sm v-text sl spring" data-close>Cancel</button>
    <button class="btn btn-sm sl spring bg-error text-on-error" id="rfConfirm"><span class="ms" aria-hidden="true">undo</span>Refund</button>
  </div>
</div>

<!-- new order dialog -->
<div id="newOrderDlg" class="dialog" role="dialog" aria-modal="true" aria-labelledby="noTitle" inert>
  <div class="flex items-start gap-4">
    <svg viewBox="0 0 48 48" class="w-14 h-14 flex-none" aria-hidden="true"><path id="noShape" fill="var(--md-tertiary-container)"/></svg>
    <div><h2 id="noTitle" class="headline text-2xl">New order</h2><p class="text-sm text-on-surface-variant mt-1">Create a manual order, e.g. for a phone sale.</p></div>
  </div>
  <form id="newOrderForm" class="mt-6 flex flex-col gap-4">
    <label class="tf filled"><input name="customer" placeholder=" " required autocomplete="name" /><span>Customer name</span></label>
    <label class="tf filled"><input name="email" type="email" placeholder=" " autocomplete="email" /><span>Email (optional)</span></label>
    <label class="tf filled"><select name="product" aria-label="Product">${catalog.map(p => `<option value="${esc(p.name)}">${esc(p.name)} · ${money(p.price, 2)}</option>`).join('')}</select><span>Product</span></label>
    <div>
      <div class="label-caps mb-2" id="noQtyL">Quantity</div>
      <div class="cgroup" data-single role="group" aria-labelledby="noQtyL" id="noQty">
        ${[1, 2, 3, 4].map(n => `<button type="button" class="sl spring" aria-pressed="${n === 1}" data-q="${n}">${n === 1 ? '<span class="ms sel" aria-hidden="true">check</span>' : ''}${n}</button>`).join('')}
      </div>
    </div>
    <label class="flex items-center justify-between gap-4 py-1">
      <span><span class="font-semibold block">Mark as paid</span><span class="text-xs text-on-surface-variant">Payment collected outside the store</span></span>
      <span class="sw"><input type="checkbox" role="switch" name="paid" checked /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></span>
    </label>
    <div class="flex justify-end gap-2 pt-2">
      <button type="button" class="btn btn-sm v-text sl spring" data-close>Cancel</button>
      <button type="submit" class="btn btn-sm v-filled sl spring"><span class="ms" aria-hidden="true">add_shopping_cart</span>Create order</button>
    </div>
  </form>
</div>

<style>
  .sortbtn { display: inline-flex; align-items: center; gap: 2px; text-transform: inherit; letter-spacing: inherit; font: inherit; color: inherit; border-radius: 8px; padding: 4px 6px; margin: -4px -6px; }
  .sortbtn:hover { color: var(--md-on-surface); background: var(--md-surface-container-high); }
  .sortbtn .ms { font-size: 18px; width: 18px; }
  [aria-sort="ascending"] .sortbtn, [aria-sort="descending"] .sortbtn { color: var(--md-primary); }
  .ord-row { cursor: pointer; }
  .step-node { transition: scale var(--sd) var(--sp); }
</style>`;

export default function render(main, ctx) {
  main.innerHTML = HTML;
  hydrate(main, ctx);
  const q = s => $(s, main);
  // menus/bulk bar must leave with the page
  ctx.cleanup(() => { ['#exportMenu', '#ppMenu'].forEach(s => document.querySelector(s)?.remove()); document.body.classList.remove('has-selection'); });

  let orders = SEED.map(o => ({ ...o, items: o.items.map(i => ({ ...i })) }));
  const state = {
    status: statusMeta[ctx.query.get('status')] ? ctx.query.get('status') : 'all',
    q: ctx.query.get('q') || '',
    days: 0, sort: 'date', dir: -1, page: 0, per: 10,
  };
  const selected = new Set();
  q('#ordSearch').value = state.q;

  /* ── filter chips with counts ── */
  const renderFilters = () => {
    const count = s => orders.filter(o => s === 'all' || o.status === s).length;
    q('#ordFilters').innerHTML = ['all', 'paid', 'pending', 'shipped', 'refunded'].map(s => `
      <button class="chip sl spring" aria-pressed="${state.status === s}" data-f="${s}"><span class="ms chk" aria-hidden="true">check</span>${s === 'all' ? 'All' : statusMeta[s].label}<span class="ml-1.5 text-xs font-bold opacity-70">${count(s)}</span></button>`).join('');
  };
  q('#ordFilters').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    state.status = c.dataset.f; state.page = 0; renderFilters(); renderRows();
    q(`#ordFilters [data-f="${state.status}"]`).focus();
  });
  q('#ordRange').addEventListener('select', e => { state.days = +e.detail.dataset.days; state.page = 0; renderRows(); });
  let st;
  q('#ordSearch').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); state.page = 0; renderRows(); }, 120); });
  ctx.cleanup(() => clearTimeout(st));

  /* ── sorting ── */
  $$('[data-sort]', main).forEach(h => h.querySelector('button').addEventListener('click', () => {
    const k = h.dataset.sort;
    state.dir = state.sort === k ? -state.dir : (k === 'customer' || k === 'status' ? 1 : -1);
    state.sort = k; renderRows(true);
    announce(`Sorted by ${k}, ${state.dir > 0 ? 'ascending' : 'descending'}`);
  }));
  const syncSortHeaders = () => $$('[data-sort]', main).forEach(h => {
    const on = h.dataset.sort === state.sort;
    h.setAttribute('aria-sort', on ? (state.dir > 0 ? 'ascending' : 'descending') : 'none');
    h.querySelector('.ms').textContent = on ? (state.dir > 0 ? 'arrow_upward' : 'arrow_downward') : '';
  });

  const filtered = () => {
    const cutoff = state.days ? Date.now() - state.days * 864e5 : 0;
    const qq = state.q.toLowerCase();
    const list = orders.filter(o =>
      (state.status === 'all' || o.status === state.status) &&
      o.date.getTime() >= cutoff &&
      (!qq || `${o.id} ${o.customer} ${o.email} ${o.items.map(i => i.name).join(' ')}`.toLowerCase().includes(qq)));
    const k = state.sort, d = state.dir;
    return list.sort((a, b) => d * (k === 'customer' ? a.customer.localeCompare(b.customer) : k === 'amount' ? a.amount - b.amount : k === 'status' ? STATUS_ORDER[a.status] - STATUS_ORDER[b.status] : a.date - b.date));
  };

  /* ── rows ── */
  const row = o => {
    const s = statusMeta[o.status], sel = selected.has(o.id);
    const itemsTxt = o.items.length === 1 ? o.items[0].name : `${o.items[0].name} +${o.items.length - 1}`;
    return `
    <div role="row" class="order-row ord-row spring grid grid-cols-[40px_minmax(0,1fr)_auto] ${COLS} items-center gap-3 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container" data-id="${o.id}" ${sel ? 'data-selected' : ''}>
      <span role="cell">${cb({ checked: sel, label: `Select order ${o.id} from ${o.customer}` })}</span>
      <span role="cell" class="flex items-center gap-3 min-w-0">
        ${avatar(o.customer, o.shape, o.tone, 'w-10 h-10 hidden sm:block')}
        <span class="min-w-0">
          <button class="font-semibold truncate block max-w-full text-left hover:underline" data-open="${o.id}">${esc(o.customer)}</button>
          <span class="text-xs text-on-surface-variant truncate block">${o.id}<span class="md:hidden"> · ${fmtDate(o.date)}</span></span>
        </span>
      </span>
      <span role="cell" class="hidden md:block truncate text-sm">${esc(itemsTxt)}</span>
      <span role="cell" class="hidden md:block text-sm text-on-surface-variant">${fmtDate(o.date)}</span>
      <span role="cell" class="hidden md:block text-right font-bold tabular-nums">${money(o.amount, 2)}</span>
      <span role="cell" class="hidden md:block"><span class="pill ${s.cls}">${s.label}</span></span>
      <span role="cell" class="md:hidden flex flex-col items-end gap-1"><span class="font-bold tabular-nums">${money(o.amount, 2)}</span><span class="pill ${s.cls}">${s.label}</span></span>
      <span role="cell" class="hidden md:block"><button class="ibtn v-standard sl spring" data-open="${o.id}" aria-label="Open order ${o.id}" data-tip="Details"><span class="ms" aria-hidden="true">chevron_right</span></button></span>
    </div>`;
  };
  function renderRows(animate = true) {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / state.per));
    state.page = Math.min(state.page, pages - 1);
    const slice = list.slice(state.page * state.per, (state.page + 1) * state.per);
    const rows = q('#ordRows');
    rows.innerHTML = slice.length ? slice.map(row).join('') : `
      <div role="row" class="bg-surface-container-lowest py-14 px-6 flex flex-col items-center text-center gap-3">
        <span role="cell" class="contents">
          <svg viewBox="0 0 48 48" class="w-24 h-24 spin-slow" aria-hidden="true"><path d="${shapePath('flower8')}" fill="var(--md-primary-container)"/></svg>
          <span class="headline text-xl">No orders match</span>
          <span class="text-on-surface-variant text-sm">Try another status, date range or search.</span>
          <button class="btn btn-sm v-tonal sl spring mt-2" id="ordReset"><span class="ms" aria-hidden="true">filter_alt_off</span>Clear filters</button>
        </span>
      </div>`;
    if (animate) [...rows.children].forEach((r, i) => enter(r, i));
    const from = list.length ? state.page * state.per + 1 : 0;
    q('#ordCount').textContent = `${from}–${state.page * state.per + slice.length} of ${list.length}`;
    q('#pgPrev').disabled = state.page === 0;
    q('#pgNext').disabled = state.page >= pages - 1;
    const nums = [];
    for (let i = 0; i < pages; i++) if (pages <= 5 || Math.abs(i - state.page) <= 1 || i === 0 || i === pages - 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
    q('#pgNums').innerHTML = nums.map(i => i === '…' ? '<span class="px-1" aria-hidden="true">…</span>' :
      `<button class="ibtn ${i === state.page ? 'v-toggle' : 'v-standard'} sl spring" ${i === state.page ? 'aria-pressed="true" aria-current="page"' : ''} data-pg="${i}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('');
    syncSortHeaders(); syncSel();
  }
  q('#pgPrev').addEventListener('click', () => { state.page--; renderRows(); });
  q('#pgNext').addEventListener('click', () => { state.page++; renderRows(); });
  q('#pgNums').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) { state.page = +b.dataset.pg; renderRows(); } });
  main.addEventListener('click', e => { if (e.target.closest('#ordReset')) { state.status = 'all'; state.q = ''; state.days = 0; q('#ordSearch').value = ''; renderFilters(); renderRows(); } });

  /* per page menu */
  bindMenu(q('#ppBtn'), q('#ppMenu'), { placement: 'top-start' });
  document.querySelector('#ppMenu').addEventListener('click', e => {
    const b = e.target.closest('[data-pp]'); if (!b) return;
    state.per = +b.dataset.pp; state.page = 0;
    $$('#ppMenu [data-pp]').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.querySelector('.ms').textContent = on ? 'check' : ''; });
    q('#ppVal').textContent = state.per; renderRows();
  });
  bindMenu(q('#exportMore'), q('#exportMenu'), {
    placement: 'bottom-end',
    onOpen: () => q('#exportMore').setAttribute('aria-expanded', 'true'),
  });
  q('#exportBtn').addEventListener('click', () => snack('Exporting CSV…'));

  /* ── selection + bulk ── */
  const bar = q('#ordSelBar');
  function syncSel() {
    const n = selected.size;
    q('#ordSelCount').textContent = n;
    bar.classList.toggle('translate-y-[160%]', !n); bar.classList.toggle('opacity-0', !n); bar.classList.toggle('pointer-events-none', !n);
    bar.toggleAttribute('inert', !n);
    document.body.classList.toggle('has-selection', n > 0);
    const ids = $$('.ord-row', main).map(r => r.dataset.id), all = q('#ordAll');
    all.checked = ids.length > 0 && ids.every(i => selected.has(i));
    all.indeterminate = !all.checked && ids.some(i => selected.has(i));
  }
  q('#ordRows').addEventListener('change', e => {
    const r = e.target.closest('.ord-row'); if (!r) return;
    e.target.checked ? selected.add(r.dataset.id) : selected.delete(r.dataset.id);
    r.toggleAttribute('data-selected', e.target.checked); syncSel();
  });
  q('#ordAll').addEventListener('change', e => {
    $$('.ord-row', main).forEach(r => { e.target.checked ? selected.add(r.dataset.id) : selected.delete(r.dataset.id); r.toggleAttribute('data-selected', e.target.checked); r.querySelector('input').checked = e.target.checked; });
    syncSel();
  });
  q('#ordSelClear').addEventListener('click', () => { selected.clear(); renderRows(false); });
  $$('[data-bulk]', main).forEach(b => b.addEventListener('click', async () => {
    const ids = [...selected], n = ids.length, s = n > 1 ? 's' : '';
    if (b.dataset.bulk === 'print') return snack(`Printing ${n} packing slip${s}`);
    if (b.dataset.bulk === 'shipped') {
      orders.forEach(o => ids.includes(o.id) && o.status !== 'refunded' && (o.status = 'shipped'));
      selected.clear(); renderFilters(); renderRows(false);
      return snack(`${n} order${s} marked as shipped`);
    }
    const backup = orders.slice();
    await Promise.all($$('.ord-row', main).filter(r => ids.includes(r.dataset.id)).map(leave));
    orders = orders.filter(o => !ids.includes(o.id));
    selected.clear(); renderFilters(); renderRows(false);
    snack(`${n} order${s} deleted`, 'Undo', () => { orders = backup; renderFilters(); renderRows(); });
  }));

  /* ── detail sheet ── */
  const sheet = q('#orderSheet');
  let sheetWave = null, current = null;
  const steps = [['Ordered', 'shopping_bag'], ['Paid', 'payments'], ['Shipped', 'local_shipping'], ['Delivered', 'home']];
  function openSheet(id) {
    const o = orders.find(x => x.id === id); if (!o) return;
    current = o;
    const s = statusMeta[o.status], refunded = o.status === 'refunded';
    sheet.innerHTML = `
      <div class="p-6 pb-4 flex items-start gap-3 sticky top-0 bg-surface-container-low z-10">
        <div class="flex-1 min-w-0">
          <div class="label-caps">Order</div>
          <h2 id="osTitle" class="display text-[40px] mt-1">${o.id}</h2>
          <div class="flex flex-wrap items-center gap-2 mt-2"><span class="pill ${s.cls}">${s.label}</span><span class="text-sm text-on-surface-variant">${o.date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
        </div>
        <button class="ibtn md v-standard sl spring" data-close aria-label="Close order details" data-tip="Close"><span class="ms" aria-hidden="true">close</span></button>
      </div>
      <div class="px-6 pb-6 flex flex-col gap-5">
        <section class="rounded-lg bg-surface-container p-5" aria-label="Fulfilment progress">
          <div class="relative">
            <svg class="absolute left-5 right-5 top-[12px] h-4" style="width:calc(100% - 40px)" id="osWave" role="progressbar" aria-label="Fulfilment" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${s.step}" aria-valuetext="${refunded ? 'Refunded' : steps[s.step][0]}"></svg>
            <ol class="relative flex justify-between">
              ${steps.map(([label, icon], i) => {
                const done = i <= s.step && !(refunded && i > 0);
                const cur = i === s.step;
                return `<li class="flex flex-col items-center gap-2 w-10">
                  <span class="step-node relative w-10 h-10 grid place-items-center ${cur ? 'scale-110' : ''}">
                    <svg viewBox="0 0 48 48" class="absolute inset-0 w-10 h-10 ${cur ? 'spin-slow' : ''}" aria-hidden="true"><path d="${shapePath(cur ? 'cookie9' : 'circle')}" fill="${done ? (refunded && cur ? 'var(--md-error)' : 'var(--md-primary)') : 'var(--md-surface-container-highest)'}"/></svg>
                    <span class="ms filled relative text-[20px]" style="color:${done ? (refunded && cur ? 'var(--md-on-error)' : 'var(--md-on-primary)') : 'var(--md-on-surface-variant)'}" aria-hidden="true">${refunded && cur ? 'undo' : done && !cur ? 'check' : icon}</span>
                  </span>
                  <span class="text-xs font-semibold whitespace-nowrap ${done ? '' : 'text-on-surface-variant'}">${refunded && i === 1 ? 'Refunded' : label}<span class="sr-only">${done ? ', complete' : ', pending'}</span></span>
                </li>`;
              }).join('')}
            </ol>
          </div>
        </section>

        <section class="flex items-center gap-3 rounded-lg bg-surface-container p-4" aria-label="Customer">
          ${avatar(o.customer, o.shape, o.tone, 'w-12 h-12')}
          <div class="flex-1 min-w-0"><div class="font-semibold truncate">${esc(o.customer)}</div><div class="text-sm text-on-surface-variant truncate">${esc(o.email)} · ${o.city}</div></div>
          <a class="ibtn v-tonal sl spring" href="#/messages" aria-label="Message ${esc(o.customer)}" data-tip="Message"><span class="ms" aria-hidden="true">chat</span></a>
          <a class="ibtn v-tonal sl spring" href="mailto:${esc(o.email)}" aria-label="Email ${esc(o.customer)}" data-tip="Email"><span class="ms" aria-hidden="true">mail</span></a>
        </section>

        <section aria-labelledby="osItemsH">
          <h3 id="osItemsH" class="label-caps mb-2">Items</h3>
          <ul class="xlist">
            ${o.items.map((it, i) => `<li class="flex items-center gap-3 p-3 bg-surface-container-lowest">
              <svg viewBox="0 0 1 1" class="w-12 h-12 flex-none" aria-hidden="true"><g clip-path="url(#clip-${['cookie12', 'flower8', 'clover4'][i % 3]})"><rect width="1" height="1" fill="var(--md-${['primary', 'tertiary', 'secondary'][i % 3]}-container)"/><circle cx=".7" cy=".32" r=".28" fill="var(--md-${['tertiary', 'primary', 'primary'][i % 3]})"/></g></svg>
              <div class="flex-1 min-w-0"><div class="font-medium truncate">${esc(it.name)}</div><div class="text-xs text-on-surface-variant">${it.qty} × ${money(it.price, 2)}</div></div>
              <span class="font-bold tabular-nums">${money(it.price * it.qty, 2)}</span></li>`).join('')}
          </ul>
          <dl class="mt-3 px-3 text-sm grid grid-cols-[1fr_auto] gap-y-1.5">
            <dt class="text-on-surface-variant">Subtotal</dt><dd class="text-right tabular-nums">${money(o.subtotal, 2)}</dd>
            <dt class="text-on-surface-variant">Shipping</dt><dd class="text-right tabular-nums">${o.shipping ? money(o.shipping, 2) : 'Free'}</dd>
            <dt class="font-bold text-base pt-1">Total</dt><dd class="text-right font-bold text-base pt-1 tabular-nums">${money(o.amount, 2)}</dd>
            <dt class="text-on-surface-variant">Paid with</dt><dd class="text-right">${o.payment}</dd>
          </dl>
        </section>

        <section aria-labelledby="osTimeH">
          <h3 id="osTimeH" class="label-caps mb-3">Timeline</h3>
          <ol class="relative flex flex-col gap-4 pl-1">
            <span class="absolute left-[15px] top-3 bottom-3 w-0.5 bg-outline-variant rounded-full" aria-hidden="true"></span>
            ${[
              ['shopping_bag', 'Order placed', o.date],
              ...(s.step >= 1 ? [['payments', `Payment captured · ${o.payment}`, new Date(o.date.getTime() + 6e5)]] : []),
              ...(o.status === 'shipped' ? [['local_shipping', 'Handed to courier', new Date(o.date.getTime() + 864e5)]] : []),
              ...(refunded ? [['undo', 'Refund issued', new Date(o.date.getTime() + 2 * 864e5)]] : []),
            ].reverse().map(([icon, text, d]) => `<li class="relative flex items-start gap-3">
              <span class="relative z-10 w-8 h-8 rounded-full grid place-items-center bg-secondary-container text-on-secondary-container flex-none" aria-hidden="true"><span class="ms text-[18px]">${icon}</span></span>
              <div class="pt-1"><div class="text-sm font-medium">${text}</div><div class="text-xs text-on-surface-variant">${d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</div></div></li>`).join('')}
          </ol>
        </section>
      </div>
      <div class="mt-auto p-4 sticky bottom-0 bg-surface-container-low flex flex-wrap gap-2 justify-end border-t border-outline-variant">
        <button class="btn btn-sm v-text sl spring" data-snack="Sending invoice to printer"><span class="ms" aria-hidden="true">print</span>Print</button>
        <button class="btn btn-sm v-outlined sl spring" id="osRefund" ${refunded ? 'disabled' : ''}><span class="ms" aria-hidden="true">undo</span>Refund</button>
        <button class="btn btn-sm v-filled sl spring" id="osShip" ${o.status !== 'paid' ? 'disabled' : ''}><span class="ms" aria-hidden="true">local_shipping</span>Mark shipped</button>
      </div>`;
    sheetWave && sheetWave.destroy();
    sheetWave = wavyLinear(sheet.querySelector('#osWave'), { value: 0, stroke: 4, color: refunded ? 'var(--md-error)' : 'var(--md-primary)' });
    setTimeout(() => sheetWave && sheetWave.set(s.step / 3 + (o.status === 'shipped' ? 1 / 6 : 0)), 260);
    openModal(sheet, { initial: sheet.querySelector('[data-close]'), onClose: () => { sheetWave && sheetWave.destroy(); sheetWave = null; } });
  }
  ctx.cleanup(() => sheetWave && sheetWave.destroy());
  q('#ordRows').addEventListener('click', e => {
    if (e.target.closest('.cb')) return;
    const b = e.target.closest('[data-open]');
    const r = e.target.closest('.ord-row');
    if (b) openSheet(b.dataset.open); else if (r && !e.target.closest('button, a, input, label')) openSheet(r.dataset.id);
  });
  sheet.addEventListener('click', e => {
    if (e.target.closest('#osShip')) {
      current.status = 'shipped'; closeModal(sheet); renderFilters(); renderRows(false);
      snack(`${current.id} marked as shipped`);
    }
    if (e.target.closest('#osRefund')) {
      q('#rfAmt').textContent = money(current.amount, 2);
      openModal(q('#refundDlg'), { initial: q('#refundDlg [data-close]') });
    }
  });
  q('#rfConfirm').addEventListener('click', () => {
    current.status = 'refunded';
    closeModal(q('#refundDlg')); closeModal(sheet);
    renderFilters(); renderRows(false);
    snack(`Refunded ${money(current.amount, 2)} for ${current.id}`);
  });

  /* ── new order dialog ── */
  const noDlg = q('#newOrderDlg');
  const noShape = morph(q('#noShape'), { shape: 'circle', r: 24 });
  ctx.cleanup(() => noShape.destroy());
  let qty = 1;
  q('#noQty').addEventListener('select', e => { qty = +e.detail.dataset.q; });
  const openNew = () => {
    openModal(noDlg, { initial: noDlg.querySelector('input') });
    noShape.set('circle'); setTimeout(() => noShape.to('clover4'), 120);
  };
  q('#newOrderBtn').addEventListener('click', openNew);
  q('#newOrderForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const p = catalog.find(c => c.name === f.get('product'));
    const name = String(f.get('customer')).trim();
    const id = '#' + (Math.max(...orders.map(o => +o.id.slice(1))) + 1);
    const subtotal = p.price * qty;
    orders.unshift({
      id, customer: name, email: String(f.get('email') || `${name.split(' ')[0].toLowerCase()}@mail.com`), city: '—',
      items: [{ ...p, qty }], subtotal, shipping: 0, amount: subtotal, status: f.get('paid') ? 'paid' : 'pending',
      date: new Date(), payment: 'Manual', shape: 'flower8', tone: 'tertiary',
    });
    closeModal(noDlg); e.target.reset();
    state.status = 'all'; state.sort = 'date'; state.dir = -1; state.page = 0;
    renderFilters(); renderRows();
    snack(`Order ${id} created for ${name}`, 'View', () => openSheet(id));
  });

  renderFilters();
  renderRows();
  if (ctx.query.get('new') === '1') setTimeout(openNew, 80);
}
