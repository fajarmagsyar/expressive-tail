import { shapePath, morph } from 'expressivetail';
import { $, $$, esc, TONE, money, enter, snack, hydrate, pageHeader, bindMenu, openModal, closeModal, announce, slider } from '../lib/ui.js';
import { products as SEED, categories } from '../data/products.js';

export const title = 'Products';

const SORTS = {
  popular: { label: 'Most popular', fn: (a, b) => b.sold - a.sold },
  newest: { label: 'Newest', fn: (a, b) => a.added - b.added },
  priceAsc: { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  priceDesc: { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating },
};
const PICKER = ['cookie12', 'flower8', 'clover4', 'sunny', 'cookie9', 'pentagon', 'squircle', 'cookie6'];
const HOVER_SHAPE = { cookie12: 'flower8', flower8: 'cookie12', clover4: 'sunny', sunny: 'clover4', cookie9: 'softBurst', squircle: 'cookie6', cookie6: 'squircle', pentagon: 'cookie9' };

const stockPill = p => p.stock === 0 ? '<span class="pill err">Sold out</span>' : p.stock <= 10 ? `<span class="pill warn">Low · ${p.stock} left</span>` : '<span class="pill ok">In stock</span>';
const stars = r => `<span class="inline-flex items-center gap-1 text-sm"><span class="ms filled text-[18px] text-tertiary" aria-hidden="true">star</span><span class="font-semibold">${r.toFixed(1)}</span><span class="sr-only"> out of 5 stars</span></span>`;
/** Generated product art, clipped by a morphable shape. */
const art = (p, cls) => `
  <svg viewBox="0 0 1 1" class="${cls}" aria-hidden="true">
    <defs><clipPath id="pc-${p.id}" clipPathUnits="objectBoundingBox"><path data-clip="${p.id}" d="${shapePath(p.shape, 0.5, 0.5, 0.5, 0, 4)}"/></clipPath></defs>
    <g clip-path="url(#pc-${p.id})">
      <rect width="1" height="1" fill="${TONE[p.a].fill}"/>
      <circle cx=".66" cy=".36" r=".17" fill="${TONE[p.b].strong}"/>
      <ellipse cx=".18" cy="1.02" rx=".62" ry=".36" fill="${TONE[p.b].fill}"/>
      <ellipse cx=".72" cy="1.08" rx=".7" ry=".4" fill="${TONE[p.a].strong}"/>
    </g>
  </svg>`;

const HTML = `
<div class="grid grid-cols-1 gap-4">
  ${pageHeader({
    title: 'Products',
    sub: 'Your catalogue: stock, pricing and what’s selling.',
    actions: `<button class="btn btn-sm v-filled sl spring" id="addProductBtn"><span class="ms" aria-hidden="true">add</span>Add product</button>`,
  })}
  <section class="card bg-surface-container-low p-4 sm:p-7" aria-label="Catalogue">
    <div class="flex flex-wrap items-center gap-3">
      <div id="catChips" class="flex flex-wrap gap-2" role="group" aria-label="Category"></div>
      <div class="flex items-center gap-2 ml-auto">
        <button class="btn btn-sm v-outlined sl spring" id="sortBtn"><span class="ms" aria-hidden="true">sort</span><span id="sortLabel">Most popular</span></button>
        <div class="cgroup" id="prodView" data-single role="group" aria-label="Layout">
          <button class="sl spring px-3!" aria-pressed="true" data-view="grid" aria-label="Grid view" data-tip="Grid"><span class="ms" aria-hidden="true">grid_view</span></button>
          <button class="sl spring px-3!" aria-pressed="false" data-view="list" aria-label="List view" data-tip="List"><span class="ms" aria-hidden="true">view_list</span></button>
        </div>
      </div>
    </div>
    <p id="prodCount" class="text-sm text-on-surface-variant mt-4" aria-live="polite"></p>
    <div id="prodWrap" class="mt-3"></div>
  </section>
</div>

<div class="menu" id="sortMenu" aria-label="Sort by">
  ${Object.entries(SORTS).map(([k, s]) => `<button role="menuitemradio" aria-checked="${k === 'popular'}" class="sl" data-sort="${k}"><span class="ms" aria-hidden="true">${k === 'popular' ? 'check' : ''}</span>${s.label}</button>`).join('')}
</div>

<div id="addDlg" class="dialog w-[min(620px,calc(100vw-32px))]!" role="dialog" aria-modal="true" aria-labelledby="apTitle" inert>
  <div class="flex items-start gap-5">
    <svg viewBox="0 0 1 1" class="w-24 h-24 flex-none" aria-hidden="true">
      <defs><clipPath id="apClip" clipPathUnits="objectBoundingBox"><path id="apClipPath"/></clipPath></defs>
      <g clip-path="url(#apClip)"><rect width="1" height="1" fill="var(--md-primary-container)"/><circle cx=".68" cy=".32" r=".22" fill="var(--md-tertiary)"/><rect y=".72" width="1" height=".3" fill="var(--md-primary)"/></g>
    </svg>
    <div class="min-w-0"><h2 id="apTitle" class="headline text-2xl">Add product</h2><p class="text-sm text-on-surface-variant mt-1">Pick a shape for the product art. It’s used across your storefront.</p></div>
  </div>
  <form id="addForm" class="mt-6 flex flex-col gap-5">
    <label class="tf filled"><input name="name" placeholder=" " required /><span>Product name</span></label>
    <div class="grid sm:grid-cols-2 gap-4">
      <label class="tf filled"><select name="category" aria-label="Category">${categories.map(c => `<option>${c}</option>`).join('')}</select><span>Category</span></label>
      <label class="tf filled"><input name="stock" type="number" min="0" value="25" placeholder=" " inputmode="numeric" /><span>Units in stock</span></label>
    </div>
    <label class="tf filled"><textarea name="desc" rows="2" placeholder=" "></textarea><span>Short description</span></label>
    <div>
      <div class="label-caps mb-3">Price</div>
      ${slider({ value: 120, min: 10, max: 1000, label: 'Price in dollars', prefix: '$' })}
    </div>
    <fieldset>
      <legend class="label-caps mb-2">Art shape</legend>
      <div class="flex flex-wrap gap-2" id="apShapes">
        ${PICKER.map((s, i) => `
          <label class="shape-opt relative w-14 h-14 rounded-md grid place-items-center cursor-pointer bg-surface-container-highest spring">
            <input type="radio" name="shape" value="${s}" class="sr-only" ${i === 0 ? 'checked' : ''} aria-label="${s.replace(/\d+/, ' $&')}" />
            <svg viewBox="0 0 48 48" class="w-9 h-9" aria-hidden="true"><path d="${shapePath(s)}" fill="var(--md-primary)"/></svg>
          </label>`).join('')}
      </div>
    </fieldset>
    <label class="flex items-center justify-between gap-4">
      <span><span class="font-semibold block">Publish now</span><span class="text-xs text-on-surface-variant">Visible on the storefront immediately</span></span>
      <span class="sw"><input type="checkbox" role="switch" name="publish" checked /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></span>
    </label>
    <div class="flex justify-end gap-2">
      <button type="button" class="btn btn-sm v-text sl spring" data-close>Cancel</button>
      <button type="submit" class="btn btn-sm v-filled sl spring"><span class="ms" aria-hidden="true">add</span>Add product</button>
    </div>
  </form>
</div>

<style>
  .shape-opt:has(input:checked) { background: var(--md-secondary-container); border-radius: var(--r-lg); box-shadow: inset 0 0 0 3px var(--md-primary); }
  .shape-opt:has(input:focus-visible) { outline: 3px solid var(--md-secondary); outline-offset: 2px; }
  .prod-card .fav[aria-pressed="true"] { color: var(--md-tertiary); }
</style>`;

export default function render(main, ctx) {
  main.innerHTML = HTML;
  hydrate(main, ctx);
  const q = s => $(s, main);
  ctx.cleanup(() => document.querySelector('#sortMenu')?.remove());
  const list = SEED.map(p => ({ ...p, fav: false }));
  const state = { cat: 'All', sort: 'popular', view: 'grid' };
  try { state.view = localStorage.getItem('et-prod-view') || 'grid'; } catch {}

  /* chips */
  const renderChips = () => {
    q('#catChips').innerHTML = ['All', ...categories].map(c => `
      <button class="chip sl spring" aria-pressed="${state.cat === c}" data-cat="${c}"><span class="ms chk" aria-hidden="true">check</span>${c}</button>`).join('');
  };
  q('#catChips').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat; renderChips(); renderList(); q(`[data-cat="${state.cat}"]`).focus();
  });

  /* sort menu */
  bindMenu(q('#sortBtn'), q('#sortMenu'), { placement: 'bottom-end' });
  document.querySelector('#sortMenu').addEventListener('click', e => {
    const b = e.target.closest('[data-sort]'); if (!b) return;
    state.sort = b.dataset.sort;
    $$('#sortMenu [data-sort]').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.querySelector('.ms').textContent = on ? 'check' : ''; });
    q('#sortLabel').textContent = SORTS[state.sort].label;
    renderList(); announce(`Sorted by ${SORTS[state.sort].label}`);
  });
  q('#sortBtn').setAttribute('aria-label', 'Sort products');

  /* view toggle */
  $$('#prodView button', main).forEach(b => b.setAttribute('aria-pressed', b.dataset.view === state.view));
  q('#prodView').addEventListener('select', e => { state.view = e.detail.dataset.view; try { localStorage.setItem('et-prod-view', state.view); } catch {} renderList(); });

  const card = p => `
    <article class="prod-card relative rounded-xl bg-surface-container-lowest p-3 flex flex-col spring hover:bg-surface-container" data-id="${p.id}">
      <div class="relative">
        ${art(p, 'w-full aspect-square block')}
        <button class="fav ibtn v-standard sl spring absolute top-1 right-1 bg-surface/70! backdrop-blur" data-fav aria-pressed="${p.fav}" aria-label="Favourite ${esc(p.name)}" data-tip="Favourite"><span class="ms" aria-hidden="true">favorite</span></button>
      </div>
      <div class="px-2 pt-3 pb-1 flex flex-col gap-1 flex-1">
        <div class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">${p.category}</div>
        <h3 class="headline text-lg leading-snug"><button class="text-left outline-none focus-visible:underline" data-edit>${esc(p.name)}</button></h3>
        <div class="flex items-center gap-2 text-on-surface-variant">${stars(p.rating)}<span class="text-xs">(${p.reviews})</span></div>
        <div class="flex flex-wrap items-end justify-between gap-2 mt-auto pt-2">
          <span class="display text-[28px] tabular-nums">${money(p.price, p.price % 1 ? 2 : 0)}</span>
          ${stockPill(p)}
        </div>
      </div>
    </article>`;
  const row = p => `
    <div class="prod-card grid grid-cols-[56px_minmax(0,1fr)_auto] md:grid-cols-[56px_minmax(0,2fr)_minmax(0,1fr)_100px_90px_140px_auto] items-center gap-3 md:gap-4 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container spring" data-id="${p.id}">
      ${art(p, 'w-14 h-14 block')}
      <div class="min-w-0"><button class="font-semibold truncate block max-w-full text-left focus-visible:underline outline-none" data-edit>${esc(p.name)}</button><div class="text-xs text-on-surface-variant md:hidden">${p.category} · ${money(p.price, p.price % 1 ? 2 : 0)}</div></div>
      <div class="hidden md:block text-sm text-on-surface-variant truncate">${p.category}</div>
      <div class="hidden md:block font-bold tabular-nums">${money(p.price, p.price % 1 ? 2 : 0)}</div>
      <div class="hidden md:block">${stars(p.rating)}</div>
      <div class="hidden md:block">${stockPill(p)}</div>
      <div class="flex items-center">
        <button class="fav ibtn v-standard sl spring" data-fav aria-pressed="${p.fav}" aria-label="Favourite ${esc(p.name)}" data-tip="Favourite"><span class="ms" aria-hidden="true">favorite</span></button>
        <button class="ibtn v-standard sl spring hidden sm:inline-grid" data-edit aria-label="Edit ${esc(p.name)}" data-tip="Edit"><span class="ms" aria-hidden="true">edit</span></button>
      </div>
    </div>`;

  let morphs = new Map();
  const killMorphs = () => { morphs.forEach(m => m.destroy()); morphs = new Map(); };
  ctx.cleanup(killMorphs);

  function renderList() {
    killMorphs();
    const items = list.filter(p => state.cat === 'All' || p.category === state.cat).sort(SORTS[state.sort].fn);
    q('#prodCount').textContent = `${items.length} product${items.length === 1 ? '' : 's'}`;
    const wrap = q('#prodWrap');
    if (!items.length) {
      wrap.className = 'mt-3';
      wrap.innerHTML = `<div class="rounded-xl bg-surface-container-lowest py-14 px-6 flex flex-col items-center gap-3 text-center">
        <svg viewBox="0 0 48 48" class="w-24 h-24 spin-slow" aria-hidden="true"><path d="${shapePath('sunny')}" fill="var(--md-secondary-container)"/></svg>
        <span class="headline text-xl">No ${esc(state.cat.toLowerCase())} products yet</span>
        <span class="text-sm text-on-surface-variant">Add your first one and it’ll show up here.</span>
        <button class="btn btn-sm v-filled sl spring mt-2" data-add-empty><span class="ms" aria-hidden="true">add</span>Add product</button></div>`;
      return;
    }
    wrap.className = state.view === 'grid' ? 'mt-3 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))]' : 'mt-3 xlist';
    wrap.innerHTML = items.map(state.view === 'grid' ? card : row).join('');
    [...wrap.children].forEach((el, i) => enter(el, i));
  }

  /* hover/focus → morph the clip shape */
  const morphFor = id => {
    if (!morphs.has(id)) {
      const p = list.find(x => x.id === id), path = q(`[data-clip="${id}"]`);
      if (!p || !path) return null;
      morphs.set(id, morph(path, { shape: p.shape, cx: 0.5, cy: 0.5, r: 0.5, prec: 4 }));
    }
    return morphs.get(id);
  };
  const setHover = (el, on) => {
    const card = el.closest('.prod-card'); if (!card) return;
    const p = list.find(x => x.id === card.dataset.id), m = morphFor(card.dataset.id);
    m && m.to(on ? (HOVER_SHAPE[p.shape] || 'circle') : p.shape);
  };
  const wrap = q('#prodWrap');
  wrap.addEventListener('pointerover', e => { const c = e.target.closest('.prod-card'); if (c && !c.contains(e.relatedTarget)) setHover(c, true); });
  wrap.addEventListener('pointerout', e => { const c = e.target.closest('.prod-card'); if (c && !c.contains(e.relatedTarget)) setHover(c, false); });
  wrap.addEventListener('focusin', e => { const c = e.target.closest('.prod-card'); if (c && !c.contains(e.relatedTarget)) setHover(c, true); });
  wrap.addEventListener('focusout', e => { const c = e.target.closest('.prod-card'); if (c && !c.contains(e.relatedTarget)) setHover(c, false); });
  wrap.addEventListener('click', e => {
    if (e.target.closest('[data-add-empty]')) return openAdd();
    const card = e.target.closest('.prod-card'); if (!card) return;
    const p = list.find(x => x.id === card.dataset.id);
    const fav = e.target.closest('[data-fav]');
    if (fav) { p.fav = !p.fav; fav.setAttribute('aria-pressed', p.fav); fav.querySelector('.ms').style.setProperty('--fill', p.fav ? 1 : 0); snack(p.fav ? `${p.name} added to favourites` : `${p.name} removed from favourites`); }
    if (e.target.closest('[data-edit]')) snack(`Editing ${p.name}`);
  });

  /* add product dialog */
  const dlg = q('#addDlg');
  const apMorph = morph(q('#apClipPath'), { shape: 'circle', cx: 0.5, cy: 0.5, r: 0.5, prec: 4 });
  ctx.cleanup(() => apMorph.destroy());
  q('#apShapes').addEventListener('change', e => apMorph.to(e.target.value));
  function openAdd() {
    openModal(dlg, { initial: dlg.querySelector('input[name="name"]') });
    apMorph.set('circle');
    setTimeout(() => apMorph.to(dlg.querySelector('input[name="shape"]:checked').value), 120);
  }
  q('#addProductBtn').addEventListener('click', openAdd);
  q('#addForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const p = {
      id: 'p' + Date.now(), name: String(f.get('name')).trim(), category: f.get('category'),
      price: +dlg.querySelector('input[type="range"]').value, rating: 5, reviews: 0, stock: Math.max(0, +f.get('stock') || 0),
      sold: 9999, shape: f.get('shape'), a: 'primary', b: 'tertiary', added: 0, fav: false,
    };
    list.unshift(p);
    closeModal(dlg); e.target.reset();
    dlg.querySelector('input[type="range"]').dispatchEvent(new Event('input', { bubbles: true }));
    state.cat = 'All'; renderChips(); renderList();
    snack(`${p.name} added${f.get('publish') ? ' and published' : ' as a draft'}`);
  });

  renderChips();
  renderList();
  if (ctx.query.get('new') === '1') setTimeout(openAdd, 80);
}
