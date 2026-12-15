'use client';

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from 'react';
import { morph, shapePath, type MorphController, type ShapeName } from 'expressivetail';
import { categories, products as SEED, type CatalogProduct } from '../data/products';
import { useShell } from '../components/layout/ShellContext';
import { Button, Chip, Icon, IconButton, PageHeader, Switch, TextField, useSnackbar } from '../components/ui';
import { ModalDialog } from '../components/orders/ModalDialog';
import { PopMenu, PopMenuRadio, useMenu } from '../components/orders/PopMenu';
import { Segmented } from '../components/orders/Segmented';
import { money } from '../components/orders/util';
import { PriceSlider } from '../components/products/PriceSlider';
import { ProductArt, type ArtHandle } from '../components/products/ProductArt';
import { enter } from '../lib/motion';

type Product = CatalogProduct & { fav: boolean };
type SortKey = 'popular' | 'newest' | 'priceAsc' | 'priceDesc' | 'rating';
type View = 'grid' | 'list';
const SORTS: Record<SortKey, { label: string; fn: (a: Product, b: Product) => number }> = {
  popular: { label: 'Most popular', fn: (a, b) => b.sold - a.sold },
  newest: { label: 'Newest', fn: (a, b) => a.added - b.added },
  priceAsc: { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  priceDesc: { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating },
};
const PICKER: ShapeName[] = ['cookie12', 'flower8', 'clover4', 'sunny', 'cookie9', 'pentagon', 'squircle', 'cookie6'];
const HOVER_SHAPE: Partial<Record<ShapeName, ShapeName>> = { cookie12: 'flower8', flower8: 'cookie12', clover4: 'sunny', sunny: 'clover4', cookie9: 'softBurst', squircle: 'cookie6', cookie6: 'squircle', pentagon: 'cookie9' };
const price = (p: Product) => money(p.price, p.price % 1 ? 2 : 0);

function StockPill({ p }: { p: Product }) {
  if (p.stock === 0) return <span className="pill err">Sold out</span>;
  if (p.stock <= 10) return <span className="pill warn">Low · {p.stock} left</span>;
  return <span className="pill ok">In stock</span>;
}
function Stars({ r }: { r: number }) {
  return <span className="inline-flex items-center gap-1 text-sm"><Icon name="star" filled className="text-[18px] text-tertiary" /><span className="font-semibold">{r.toFixed(1)}</span><span className="sr-only"> out of 5 stars</span></span>;
}

/** Hover/focus anywhere in the card morphs the art's clip shape. */
function useHoverMorph(p: Product) {
  const art = useRef<ArtHandle>(null);
  const set = (on: boolean) => art.current?.to(on ? (HOVER_SHAPE[p.shape] ?? 'circle') : p.shape);
  return {
    art,
    handlers: {
      onPointerEnter: () => set(true),
      onPointerLeave: () => set(false),
      onFocus: (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) set(true); },
      onBlur: (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) set(false); },
    },
  };
}

interface ItemProps { p: Product; onFav: () => void; onEdit: () => void }
const favCls = 'fav aria-pressed:text-tertiary!';

function Card({ p, onFav, onEdit }: ItemProps) {
  const { art, handlers } = useHoverMorph(p);
  return (
    <article className="prod-card relative rounded-xl bg-surface-container-lowest p-3 flex flex-col spring hover:bg-surface-container" {...handlers}>
      <div className="relative">
        <ProductArt ref={art} p={p} className="w-full aspect-square block" />
        <IconButton icon="favorite" filled={p.fav} label={`Favourite ${p.name}`} data-tip="Favourite" selected={p.fav}
          className={`${favCls} absolute top-1 right-1 bg-surface/70! backdrop-blur`} onClick={onFav} />
      </div>
      <div className="px-2 pt-3 pb-1 flex flex-col gap-1 flex-1">
        <div className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">{p.category}</div>
        <h3 className="headline text-lg leading-snug"><button type="button" className="text-left outline-none focus-visible:underline" onClick={onEdit}>{p.name}</button></h3>
        <div className="flex items-center gap-2 text-on-surface-variant"><Stars r={p.rating} /><span className="text-xs">({p.reviews})</span></div>
        <div className="flex flex-wrap items-end justify-between gap-2 mt-auto pt-2">
          <span className="display text-[28px] tabular-nums">{price(p)}</span>
          <StockPill p={p} />
        </div>
      </div>
    </article>
  );
}

function Row({ p, onFav, onEdit }: ItemProps) {
  const { art, handlers } = useHoverMorph(p);
  return (
    <div className="prod-card grid grid-cols-[56px_minmax(0,1fr)_auto] md:grid-cols-[56px_minmax(0,2fr)_minmax(0,1fr)_100px_90px_140px_auto] items-center gap-3 md:gap-4 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container spring" {...handlers}>
      <ProductArt ref={art} p={p} className="w-14 h-14 block" />
      <div className="min-w-0">
        <button type="button" className="font-semibold truncate block max-w-full text-left focus-visible:underline outline-none" onClick={onEdit}>{p.name}</button>
        <div className="text-xs text-on-surface-variant md:hidden">{p.category} · {price(p)}</div>
      </div>
      <div className="hidden md:block text-sm text-on-surface-variant truncate">{p.category}</div>
      <div className="hidden md:block font-bold tabular-nums">{price(p)}</div>
      <div className="hidden md:block"><Stars r={p.rating} /></div>
      <div className="hidden md:block"><StockPill p={p} /></div>
      <div className="flex items-center">
        <IconButton icon="favorite" filled={p.fav} label={`Favourite ${p.name}`} data-tip="Favourite" selected={p.fav} className={favCls} onClick={onFav} />
        <IconButton icon="edit" label={`Edit ${p.name}`} data-tip="Edit" className="hidden sm:inline-grid" onClick={onEdit} />
      </div>
    </div>
  );
}

export default function Products() {
  const { params, announce } = useShell();
  const snack = useSnackbar();
  const pNew = params.get('new');
  const [list, setList] = useState<Product[]>(() => SEED.map(p => ({ ...p, fav: false })));
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState<SortKey>('popular');
  const [view, setView] = useState<View>('grid');
  const [tick, setTick] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [priceV, setPriceV] = useState(120);
  const [shape, setShape] = useState<ShapeName>(PICKER[0]);
  const wrap = useRef<HTMLDivElement>(null);
  const sortMenu = useMenu();

  // persisted layout (read after mount → SSR-safe)
  useEffect(() => { try { const v = localStorage.getItem('et-prod-view'); if (v === 'grid' || v === 'list') setView(v); } catch { /* ignore */ } }, []);
  const chooseView = (v: View) => { setView(v); try { localStorage.setItem('et-prod-view', v); } catch { /* ignore */ } };

  const items = list.filter(p => cat === 'All' || p.category === cat).sort(SORTS[sort].fn);
  useEffect(() => { [...(wrap.current?.children ?? [])].forEach((el, i) => enter(el, i)); }, [cat, sort, view, tick]);

  /* add-product dialog: header art morphs to the picked shape */
  const apPath = useRef<SVGPathElement>(null);
  const apMorph = useRef<MorphController | null>(null);
  useEffect(() => {
    const m = morph(apPath.current!, { shape: 'circle', cx: 0.5, cy: 0.5, r: 0.5, prec: 4 });
    apMorph.current = m;
    return () => { m.destroy(); apMorph.current = null; };
  }, []);
  const shapeRef = useRef(shape);
  shapeRef.current = shape;
  useEffect(() => {
    if (!addOpen) return;
    apMorph.current?.set('circle');
    const t = setTimeout(() => apMorph.current?.to(shapeRef.current), 120);
    return () => clearTimeout(t);
  }, [addOpen]);
  const pickShape = (s: ShapeName) => { setShape(s); apMorph.current?.to(s); };

  useEffect(() => {
    if (pNew !== '1') return;
    const t = setTimeout(() => setAddOpen(true), 80);
    return () => clearTimeout(t);
  }, [pNew]);

  const toggleFav = (p: Product) => {
    const fav = !p.fav;
    setList(l => l.map(x => (x.id === p.id ? { ...x, fav } : x)));
    snack(fav ? `${p.name} added to favourites` : `${p.name} removed from favourites`);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const p: Product = {
      id: 'p' + Date.now(), name: String(f.get('name')).trim(), category: String(f.get('category')),
      price: priceV, rating: 5, reviews: 0, stock: Math.max(0, +(f.get('stock') ?? 0) || 0),
      sold: 9999, shape, a: 'primary', b: 'tertiary', added: 0, fav: false,
    };
    setList(l => [p, ...l]);
    setAddOpen(false); form.reset(); setPriceV(120); setShape(PICKER[0]);
    setCat('All'); setTick(t => t + 1);
    snack(`${p.name} added${f.get('publish') ? ' and published' : ' as a draft'}`);
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title="Products" sub="Your catalogue: stock, pricing and what’s selling."
        actions={<Button variant="filled" icon="add" onClick={() => setAddOpen(true)}>Add product</Button>} />
      <section className="card bg-surface-container-low p-4 sm:p-7" aria-label="Catalogue">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
            {['All', ...categories].map(c => <Chip key={c} selected={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="outlined" icon="sort" aria-label="Sort products" {...sortMenu.trigger}><span>{SORTS[sort].label}</span></Button>
            <Segmented label="Layout" value={view} onChange={chooseView} buttonClassName="px-3!"
              options={[{ value: 'grid', icon: 'grid_view', ariaLabel: 'Grid view', tip: 'Grid' }, { value: 'list', icon: 'view_list', ariaLabel: 'List view', tip: 'List' }]} />
          </div>
        </div>
        <p className="text-sm text-on-surface-variant mt-4" aria-live="polite">{items.length} product{items.length === 1 ? '' : 's'}</p>
        {items.length ? (
          <div ref={wrap} className={view === 'grid' ? 'mt-3 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))]' : 'mt-3 xlist'}>
            {items.map(p => {
              const Item = view === 'grid' ? Card : Row;
              return <Item key={`${view}-${p.id}`} p={p} onFav={() => toggleFav(p)} onEdit={() => snack(`Editing ${p.name}`)} />;
            })}
          </div>
        ) : (
          <div ref={wrap} className="mt-3">
            <div className="rounded-xl bg-surface-container-lowest py-14 px-6 flex flex-col items-center gap-3 text-center">
              <svg viewBox="0 0 48 48" className="w-24 h-24 spin-slow" aria-hidden="true"><path d={shapePath('sunny')} fill="var(--md-secondary-container)" /></svg>
              <span className="headline text-xl">No {cat.toLowerCase()} products yet</span>
              <span className="text-sm text-on-surface-variant">Add your first one and it’ll show up here.</span>
              <Button variant="filled" icon="add" className="mt-2" onClick={() => setAddOpen(true)}>Add product</Button>
            </div>
          </div>
        )}
      </section>

      <PopMenu menu={sortMenu.menu} label="Sort by" placement="bottom-end">
        {(Object.keys(SORTS) as SortKey[]).map(k => (
          <PopMenuRadio key={k} checked={sort === k} onClick={() => { setSort(k); announce(`Sorted by ${SORTS[k].label}`); }}>{SORTS[k].label}</PopMenuRadio>
        ))}
      </PopMenu>

      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} labelledBy="apTitle" className="w-[min(620px,calc(100vw-32px))]!"
        initial={el => el.querySelector<HTMLElement>('input[name="name"]')}>
        <div className="flex items-start gap-5">
          <svg viewBox="0 0 1 1" className="w-24 h-24 flex-none" aria-hidden="true">
            <defs><clipPath id="apClip" clipPathUnits="objectBoundingBox"><path ref={apPath} /></clipPath></defs>
            <g clipPath="url(#apClip)"><rect width="1" height="1" fill="var(--md-primary-container)" /><circle cx=".68" cy=".32" r=".22" fill="var(--md-tertiary)" /><rect y=".72" width="1" height=".3" fill="var(--md-primary)" /></g>
          </svg>
          <div className="min-w-0"><h2 id="apTitle" className="headline text-2xl">Add product</h2><p className="text-sm text-on-surface-variant mt-1">Pick a shape for the product art. It’s used across your storefront.</p></div>
        </div>
        <form className="mt-6 flex flex-col gap-5" onSubmit={submit}>
          <TextField name="name" label="Product name" required />
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="tf filled"><select name="category" aria-label="Category">{categories.map(c => <option key={c}>{c}</option>)}</select><span>Category</span></label>
            <TextField name="stock" type="number" min={0} defaultValue={25} inputMode="numeric" label="Units in stock" />
          </div>
          <label className="tf filled"><textarea name="desc" rows={2} placeholder=" " /><span>Short description</span></label>
          <div>
            <div className="label-caps mb-3">Price</div>
            <PriceSlider value={priceV} min={10} max={1000} onChange={setPriceV} label="Price in dollars" prefix="$" />
          </div>
          <fieldset>
            <legend className="label-caps mb-2">Art shape</legend>
            <div className="flex flex-wrap gap-2">
              {PICKER.map(s => (
                <label key={s} className="shape-opt relative w-14 h-14 rounded-md grid place-items-center cursor-pointer bg-surface-container-highest spring has-checked:bg-secondary-container has-checked:rounded-[var(--r-lg)] has-checked:shadow-[inset_0_0_0_3px_var(--md-primary)] has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-secondary has-focus-visible:outline-offset-2">
                  <input type="radio" name="shape" value={s} className="sr-only" checked={shape === s} onChange={() => pickShape(s)} aria-label={s.replace(/\d+/, ' $&')} />
                  <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true"><path d={shapePath(s)} fill="var(--md-primary)" /></svg>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center justify-between gap-4">
            <span><span className="font-semibold block">Publish now</span><span className="text-xs text-on-surface-variant">Visible on the storefront immediately</span></span>
            <Switch as="span" name="publish" defaultChecked />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="text" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="filled" icon="add">Add product</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
