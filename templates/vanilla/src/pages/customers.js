import { shapePath, morph, wavyCircular } from 'expressivetail';
import { $, $$, esc, TONE, TONES, SHAPES_CYCLE, initials, hashIndex, money, enter, snack, hydrate, pageHeader, openModal } from '../lib/ui.js';
import { customers as SEED, segments } from '../data/customers.js';

export const title = 'Customers';

const shapeOf = c => SHAPES_CYCLE[hashIndex(c.name, SHAPES_CYCLE.length)];
const toneOf = c => TONES[hashIndex(c.email, 3)];
const ago = d => d === 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : `${Math.round(d / 30)} mo ago`;
const bigAvatar = (c, cls = 'w-20 h-20') =>
  `<svg viewBox="0 0 48 48" class="${cls} flex-none hover-twist" aria-hidden="true"><path d="${shapePath(shapeOf(c))}" fill="${TONE[toneOf(c)].fill}"/><text x="24" y="29.5" text-anchor="middle" font-size="15" font-weight="800" fill="${TONE[toneOf(c)].ink}">${esc(initials(c.name))}</text></svg>`;
const tagPills = c => c.tags.map(t => `<span class="pill ${segments[t].cls}">${segments[t].label}</span>`).join('');

const HTML = `
<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
  ${pageHeader({
    title: 'Customers',
    sub: 'Everyone who has shopped with you, and how they’re doing.',
    actions: `<button class="btn btn-sm v-tonal sl spring" data-snack="Import started: we’ll email you when it’s done"><span class="ms" aria-hidden="true">upload</span>Import</button>
              <button class="btn btn-sm v-filled sl spring" data-snack="Invite link copied"><span class="ms" aria-hidden="true">person_add</span>Add customer</button>`,
  })}

  ${[
    { id: 'stTotal', label: 'Total customers', value: '2,481', sub: '68% active this quarter', v: 0.68, color: 'primary', bg: 'bg-primary-container text-on-primary-container' },
    { id: 'stNew', label: 'New this month', value: '184', sub: '74% of the 250 goal', v: 0.74, color: 'tertiary', bg: 'bg-tertiary-container text-on-tertiary-container' },
    { id: 'stRisk', label: 'Churn risk', value: '6.2%', sub: '154 people haven’t returned in 50+ days', v: 0.062, color: 'secondary', bg: 'bg-secondary-container text-on-secondary-container' },
  ].map(s => `
  <section class="card ${s.bg} p-6 flex items-center gap-5 @container" aria-labelledby="${s.id}L">
    <div class="relative w-24 h-24 flex-none">
      <svg viewBox="0 0 48 48" class="w-24 h-24" data-ring="${s.v}" data-color="${s.color}" role="progressbar" aria-labelledby="${s.id}L" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(s.v * 100)}"></svg>
      <span class="absolute inset-0 grid place-items-center text-sm font-bold" aria-hidden="true">${Math.round(s.v * 100)}%</span>
    </div>
    <div class="min-w-0">
      <h2 id="${s.id}L" class="text-sm font-semibold opacity-80">${s.label}</h2>
      <div class="display text-[clamp(30px,16cqi,48px)] tabular-nums">${s.value}</div>
      <p class="text-xs opacity-75 mt-1">${s.sub}</p>
    </div>
  </section>`).join('')}

  <section class="card sm:col-span-3 bg-surface-container-low p-4 sm:p-7" aria-label="Customer list">
    <div class="flex flex-wrap items-center gap-3">
      <div id="segChips" class="flex flex-wrap gap-2" role="group" aria-label="Segment"></div>
      <div class="flex items-center gap-2 ml-auto w-full lg:w-auto">
        <label class="search h-12! flex-1 min-w-0 lg:w-72 bg-surface-container-highest!">
          <span class="ms text-on-surface-variant" aria-hidden="true">search</span>
          <input id="custSearch" type="search" placeholder="Search customers" aria-label="Search customers" />
        </label>
        <div class="cgroup" id="viewToggle" data-single role="group" aria-label="Layout">
          <button class="sl spring px-3!" aria-pressed="true" data-view="grid" aria-label="Grid view" data-tip="Grid"><span class="ms" aria-hidden="true">grid_view</span></button>
          <button class="sl spring px-3!" aria-pressed="false" data-view="list" aria-label="List view" data-tip="List"><span class="ms" aria-hidden="true">view_list</span></button>
        </div>
      </div>
    </div>
    <p id="custCount" class="text-sm text-on-surface-variant mt-4" aria-live="polite"></p>
    <div id="custWrap" class="mt-3"></div>
  </section>
</div>

<aside id="custSheet" class="sheet" role="dialog" aria-modal="true" aria-labelledby="csName" inert></aside>`;

export default function render(main, ctx) {
  main.innerHTML = HTML;
  hydrate(main, ctx);
  const q = s => $(s, main);
  let view = 'grid';
  try { view = localStorage.getItem('et-cust-view') || 'grid'; } catch {}
  const state = { seg: 'all', q: '' };
  const list = SEED.map(c => ({ ...c, note: '' }));

  /* stat rings */
  $$('[data-ring]', main).forEach((svg, i) => {
    const c = svg.dataset.color;
    const r = wavyCircular(svg, { value: 0, stroke: 4, amplitude: 1.1, waves: 9, color: `var(--md-${c})`, track: `color-mix(in srgb, var(--md-${c}) 22%, transparent)` });
    ctx.cleanup(() => r.destroy());
    const t = setTimeout(() => r.set(Math.max(0.04, +svg.dataset.ring)), 200 + i * 120);
    ctx.cleanup(() => clearTimeout(t));
  });

  /* segment chips */
  const renderChips = () => {
    const n = s => list.filter(c => s === 'all' || c.tags.includes(s)).length;
    q('#segChips').innerHTML = ['all', 'vip', 'new', 'risk'].map(s => `
      <button class="chip sl spring" aria-pressed="${state.seg === s}" data-seg="${s}"><span class="ms chk" aria-hidden="true">check</span>${s === 'all' ? 'All' : segments[s].label}<span class="ml-1.5 text-xs font-bold opacity-70">${n(s)}</span></button>`).join('');
  };
  q('#segChips').addEventListener('click', e => {
    const b = e.target.closest('[data-seg]'); if (!b) return;
    state.seg = b.dataset.seg; renderChips(); renderList(); q(`[data-seg="${state.seg}"]`).focus();
  });
  q('#custSearch').addEventListener('input', e => { state.q = e.target.value.toLowerCase(); renderList(); });
  // sync toggle with stored view
  $$('#viewToggle button', main).forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  q('#viewToggle').addEventListener('select', e => {
    view = e.detail.dataset.view;
    try { localStorage.setItem('et-cust-view', view); } catch {}
    renderList();
  });

  const card = c => `
    <article class="relative rounded-xl bg-surface-container-lowest p-5 flex flex-col gap-4 spring hover:bg-surface-container group focus-within:outline-3 focus-within:outline-secondary">
      <div class="flex items-start gap-4">
        ${bigAvatar(c)}
        <div class="min-w-0 pt-1">
          <h3 class="headline text-lg leading-tight"><button class="text-left after:absolute after:inset-0 after:rounded-[inherit] outline-none" data-open="${c.id}">${esc(c.name)}</button></h3>
          <p class="text-sm text-on-surface-variant truncate">${c.city}</p>
          <div class="flex flex-wrap gap-1.5 mt-2">${tagPills(c)}</div>
        </div>
      </div>
      <dl class="grid grid-cols-3 gap-2 mt-auto">
        <div class="rounded-md bg-surface-container p-3 min-w-0"><dt class="text-xs text-on-surface-variant">Orders</dt><dd class="font-bold tabular-nums">${c.orders}</dd></div>
        <div class="rounded-md bg-surface-container p-3 min-w-0"><dt class="text-xs text-on-surface-variant">Spent</dt><dd class="font-bold tabular-nums truncate">${money(c.spent)}</dd></div>
        <div class="rounded-md bg-surface-container p-3 min-w-0"><dt class="text-xs text-on-surface-variant">Seen</dt><dd class="font-bold truncate">${c.lastSeenDays < 30 ? c.lastSeenDays + 'd' : Math.round(c.lastSeenDays / 30) + 'mo'}<span class="sr-only"> ago</span></dd></div>
      </dl>
    </article>`;
  const row = c => `
    <div class="relative grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1.6fr)_minmax(0,1fr)_80px_110px_minmax(0,1fr)_40px] items-center gap-3 md:gap-4 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container spring">
      ${bigAvatar(c, 'w-11 h-11')}
      <div class="min-w-0"><button class="font-semibold truncate block max-w-full text-left after:absolute after:inset-0 outline-none focus-visible:underline" data-open="${c.id}">${esc(c.name)}</button><div class="text-xs text-on-surface-variant truncate">${esc(c.email)}</div></div>
      <div class="hidden md:block text-sm truncate">${c.city}</div>
      <div class="hidden md:block text-sm tabular-nums">${c.orders} <span class="text-on-surface-variant">orders</span></div>
      <div class="text-right md:text-left font-bold tabular-nums">${money(c.spent)}</div>
      <div class="hidden md:flex flex-wrap gap-1.5">${tagPills(c) || '<span class="text-xs text-on-surface-variant">—</span>'}</div>
      <span class="ms text-on-surface-variant hidden md:block" aria-hidden="true">chevron_right</span>
    </div>`;

  function renderList() {
    const items = list.filter(c => (state.seg === 'all' || c.tags.includes(state.seg)) && (!state.q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(state.q)));
    q('#custCount').textContent = `${items.length} customer${items.length === 1 ? '' : 's'}`;
    const wrap = q('#custWrap');
    if (!items.length) {
      wrap.className = 'mt-3';
      wrap.innerHTML = `<div class="rounded-xl bg-surface-container-lowest py-14 flex flex-col items-center gap-3 text-center">
        <svg viewBox="0 0 48 48" class="w-24 h-24 spin-slow" aria-hidden="true"><path d="${shapePath('clover8')}" fill="var(--md-tertiary-container)"/></svg>
        <span class="headline text-xl">Nobody here yet</span><span class="text-sm text-on-surface-variant">Try another segment or search.</span></div>`;
      return;
    }
    wrap.className = view === 'grid' ? 'mt-3 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))]' : 'mt-3 xlist';
    wrap.setAttribute('role', 'list');
    wrap.innerHTML = items.map(c => `<div role="listitem" class="contents">${view === 'grid' ? card(c) : row(c)}</div>`).join('');
    $$(view === 'grid' ? 'article' : '.relative', wrap).forEach((el, i) => i < 24 && enter(el, i));
  }

  /* profile sheet */
  const sheet = q('#custSheet');
  let sheetMorph = null;
  function openProfile(id) {
    const c = list.find(x => x.id === id); if (!c) return;
    const tone = toneOf(c);
    const recent = Array.from({ length: Math.min(3, c.orders) }, (_, i) => ({ id: '#' + (10470 - i * 7 - hashIndex(c.name, 6)), amount: Math.round(c.spent / c.orders * (0.7 + i * 0.25)), days: c.lastSeenDays + i * 12 }));
    sheet.innerHTML = `
      <div class="relative p-6 pb-8 rounded-b-[var(--r-xl)] overflow-hidden" style="background:${TONE[tone].fill}; color:${TONE[tone].ink}">
        <svg viewBox="0 0 200 200" class="absolute -right-10 -top-10 w-56 h-56 opacity-40" aria-hidden="true"><path class="spin-slow" d="${shapePath('burst12', 100, 100, 100)}" fill="${TONE[tone].strong}"/></svg>
        <button class="ibtn md v-standard sl spring absolute right-4 top-4 text-current!" data-close aria-label="Close profile" data-tip="Close"><span class="ms" aria-hidden="true">close</span></button>
        <svg viewBox="0 0 48 48" class="relative w-24 h-24" aria-hidden="true"><path id="csShape" fill="${TONE[tone].strong}"/><text x="24" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="var(--md-on-${tone})">${esc(initials(c.name))}</text></svg>
        <h2 id="csName" class="relative display text-[34px] mt-4">${esc(c.name)}</h2>
        <p class="relative text-sm opacity-80 mt-1">${c.city} · customer for ${c.sinceDays < 30 ? c.sinceDays + ' days' : Math.round(c.sinceDays / 30) + ' months'}</p>
        <div class="relative flex flex-wrap gap-1.5 mt-3">${tagPills(c)}</div>
      </div>
      <div class="p-6 flex flex-col gap-6">
        <div class="flex gap-2">
          <a class="btn btn-sm v-filled sl spring flex-1" href="mailto:${esc(c.email)}"><span class="ms" aria-hidden="true">mail</span>Email</a>
          <a class="btn btn-sm v-tonal sl spring flex-1" href="#/messages"><span class="ms" aria-hidden="true">chat</span>Message</a>
          <a class="ibtn v-tonal sl spring" href="tel:${c.phone.replace(/\s/g, '')}" aria-label="Call ${esc(c.name)}" data-tip="Call"><span class="ms" aria-hidden="true">call</span></a>
        </div>
        <dl class="grid grid-cols-3 gap-2">
          ${[['Orders', c.orders], ['Lifetime', money(c.spent)], ['Avg. order', money(Math.round(c.spent / c.orders))]].map(([k, v]) => `
            <div class="rounded-lg bg-surface-container p-4 min-w-0"><dt class="text-xs text-on-surface-variant">${k}</dt><dd class="headline text-xl tabular-nums truncate">${v}</dd></div>`).join('')}
        </dl>
        <section aria-labelledby="csRecentH">
          <h3 id="csRecentH" class="label-caps mb-2">Recent orders</h3>
          <ul class="xlist">
            ${recent.map(o => `<li><a href="#/orders?q=${encodeURIComponent(o.id)}" class="flex items-center gap-3 p-3 bg-surface-container-lowest hover:bg-surface-container rounded-[inherit]">
              <span class="ms text-on-surface-variant" aria-hidden="true">receipt_long</span>
              <span class="flex-1 min-w-0"><span class="font-medium block">${o.id}</span><span class="text-xs text-on-surface-variant">${ago(o.days)}</span></span>
              <span class="font-bold tabular-nums">${money(o.amount)}</span></a></li>`).join('')}
          </ul>
        </section>
        <section aria-labelledby="csContactH">
          <h3 id="csContactH" class="label-caps mb-2">Contact</h3>
          <p class="text-sm flex items-center gap-2"><span class="ms text-[18px] text-on-surface-variant" aria-hidden="true">mail</span>${esc(c.email)}</p>
          <p class="text-sm flex items-center gap-2 mt-1"><span class="ms text-[18px] text-on-surface-variant" aria-hidden="true">call</span>${c.phone}</p>
        </section>
        <form id="csNoteForm" class="flex flex-col gap-2">
          <label class="tf outlined" style="--tf-bg: var(--md-surface-container-low)"><textarea rows="3" placeholder=" " name="note">${esc(c.note)}</textarea><span>Private note</span></label>
          <button class="btn btn-sm v-tonal sl spring self-end"><span class="ms" aria-hidden="true">save</span>Save note</button>
        </form>
      </div>`;
    sheetMorph && sheetMorph.destroy();
    sheetMorph = morph(sheet.querySelector('#csShape'), { shape: 'circle', r: 24 });
    setTimeout(() => sheetMorph && sheetMorph.to(shapeOf(c)), 180);
    sheet.querySelector('#csNoteForm').addEventListener('submit', e => {
      e.preventDefault(); c.note = e.target.note.value; snack(`Note saved for ${c.name.split(' ')[0]}`);
    });
    openModal(sheet, { initial: sheet.querySelector('[data-close]'), onClose: () => { sheetMorph && sheetMorph.destroy(); sheetMorph = null; } });
  }
  ctx.cleanup(() => sheetMorph && sheetMorph.destroy());
  q('#custWrap').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openProfile(b.dataset.open); });

  renderChips();
  renderList();
}
