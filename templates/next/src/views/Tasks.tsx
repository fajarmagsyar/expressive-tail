'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { useShell } from '../components/layout/ShellContext';
import { CardMenu, type MenuAction } from '../components/tasks/CardMenu';
import { CardSheet } from '../components/tasks/CardSheet';
import { KanbanCard } from '../components/tasks/KanbanCard';
import { colOf, moveCard } from '../components/tasks/util';
import { TONE } from '../components/calendar/tone';
import { Avatar, Button, Chip, Icon, IconButton, PageHeader, Shape, useSnackbar } from '../components/ui';
import { cards as seed, columns, people, priorities, type Card, type ColId, type Priority } from '../data/tasks';
import { cn } from '../lib/cn';
import { enter, springEasing } from '../lib/motion';

type Dir = 'up' | 'down' | 'left' | 'right';
/** Where the drop placeholder currently sits. */
interface Slot { col: ColId; before: string | null }
interface Drag { id: string; ghost: HTMLElement; dx: number; dy: number }

const cloneCards = () => seed.map(c => ({ ...c, tags: [...c.tags], who: [...c.who], checklist: c.checklist.map(i => ({ ...i })) }));

function AddForm({ col, onAdd, onCancel }: { col: ColId; onAdd: (title: string) => void; onCancel: () => void }) {
  const [text, setText] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { enter(form.current, 0, { opacity: 0, scale: 0.9, translate: '0 -6px' }); ta.current?.focus(); }, []);
  const submit = (e: FormEvent) => { e.preventDefault(); const v = text.trim(); if (!v) { ta.current?.focus(); return; } onAdd(v); setText(''); ta.current?.focus(); };
  return (
    <form ref={form} className="kaddform" onSubmit={submit}>
      <label className="sr-only" htmlFor={`add-${col}`}>New card title</label>
      <textarea ref={ta} id={`add-${col}`} rows={2} placeholder="What needs doing?" value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.current?.requestSubmit(); }
          if (e.key === 'Escape') { e.stopPropagation(); onCancel(); }
        }}
        className="w-full bg-transparent outline-none resize-none text-[15px] placeholder:text-on-surface-variant" />
      <div className="flex justify-end gap-2 mt-2">
        <Button size="xs" variant="text" onClick={onCancel}>Cancel</Button>
        <Button size="xs" variant="filled" type="submit">Add</Button>
      </div>
    </form>
  );
}

export default function Tasks() {
  const { announce } = useShell();
  const snack = useSnackbar();
  const [cards, setCards] = useState<Card[]>(cloneCards);
  const [who, setWho] = useState<Set<string>>(() => new Set());
  const [prio, setPrio] = useState<Set<Priority>>(() => new Set());
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState<ColId | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement; focusFirst: boolean } | null>(null);
  const [sheet, setSheet] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const [dragging, setDragging] = useState<{ id: string; height: number } | null>(null);
  const dragId = dragging?.id ?? null;
  const [slot, setSlot] = useState<Slot | null>(null);

  const board = useRef<HTMLDivElement>(null);
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const drag = useRef<Drag | null>(null);
  const slotRef = useRef<Slot | null>(null);
  const suppressClick = useRef(false);
  const detach = useRef<() => void>(() => {});
  const seq = useRef(100);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  /** DOM work after the next commit: focus a card, flash a card. */
  const after = useRef<{ focus?: string; flash?: string }>({});

  const q = search.trim().toLowerCase();
  const matches = (c: Card) => (!who.size || c.who.some(w => who.has(w))) && (!prio.size || prio.has(c.priority))
    && (!q || (c.title + ' ' + c.tags.join(' ') + ' ' + c.desc).toLowerCase().includes(q));
  const colCards = (list: Card[], col: ColId) => list.filter(c => c.col === col && matches(c));
  const filtered = !!(who.size || prio.size || q);

  const cardEl = (id: string) => board.current?.querySelector<HTMLElement>(`.kcard[data-id="${id}"]`) ?? null;

  useEffect(() => {
    board.current?.querySelectorAll('.kcard').forEach((c, i) => enter(c, i));
    return () => {
      timers.current.forEach(clearTimeout);
      detach.current();
      if (drag.current) { drag.current.ghost.remove(); document.body.classList.remove('k-dragging'); }
    };
  }, []);
  useEffect(() => {
    const a = after.current; after.current = {};
    if (a.focus) cardEl(a.focus)?.querySelector<HTMLElement>('.kopen')?.focus();
    if (a.flash) enter(cardEl(a.flash), 0, { opacity: 0.4, scale: 0.85, translate: '0 0' });
  });

  /* ── moving ── */
  const commit = (next: Card[], opts: { focus?: string; flash?: string } = {}) => { setCards(next); after.current = opts; };
  function keyMove(id: string, dir: Dir) {
    const cards = cardsRef.current;
    const c = cards.find(x => x.id === id)!, list = colCards(cards, c.col), i = list.findIndex(x => x.id === id);
    const ci = columns.findIndex(x => x.id === c.col);
    let next: Card[] | null = null;
    if (dir === 'up' && i > 0) next = moveCard(cards, id, c.col, list[i - 1].id);
    else if (dir === 'down' && i < list.length - 1) next = moveCard(cards, id, c.col, list[i + 2]?.id ?? null);
    else if (dir === 'left' && ci > 0) next = moveCard(cards, id, columns[ci - 1].id, colCards(cards, columns[ci - 1].id)[0]?.id ?? null);
    else if (dir === 'right' && ci < columns.length - 1) next = moveCard(cards, id, columns[ci + 1].id, colCards(cards, columns[ci + 1].id)[0]?.id ?? null);
    if (!next) { announce(`Can't move ${dir}`); return; }
    commit(next, { focus: id, flash: id });
    const nc = next.find(x => x.id === id)!, nl = colCards(next, nc.col);
    announce(`${c.title} moved to ${colOf(nc.col).name}, position ${nl.findIndex(x => x.id === id) + 1} of ${nl.length}`);
  }

  /* ── drag & drop (pointer events) ── */
  const placeSlot = (s: Slot) => {
    const cur = slotRef.current;
    if (cur && cur.col === s.col && cur.before === s.before) return;
    slotRef.current = s; setSlot(s);
  };
  function dragMove(x: number, y: number) {
    const d = drag.current; if (!d) return;
    d.ghost.style.left = x - d.dx + 'px'; d.ghost.style.top = y - d.dy + 'px';
    const colEl = document.elementFromPoint(x, y)?.closest<HTMLElement>('.kcol');
    if (colEl) {
      const others = [...colEl.querySelectorAll<HTMLElement>('.klist > .kcard')].filter(c => c.dataset.id !== d.id);
      const before = others.find(c => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
      placeSlot({ col: colEl.dataset.col as ColId, before: before?.dataset.id ?? null });
    }
    // auto-scroll the board near its edges
    const b = board.current;
    if (b) { const br = b.getBoundingClientRect(); if (x > br.right - 60) b.scrollLeft += 14; else if (x < br.left + 60) b.scrollLeft -= 14; }
  }
  function startDrag(id: string, card: HTMLElement, x: number, y: number) {
    setMenu(null);
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.classList.add('kghost'); ghost.removeAttribute('data-id'); ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px', display: '' });
    document.body.appendChild(ghost);
    ghost.animate([{ rotate: '0deg', scale: 1 }, { rotate: '2.5deg', scale: 1.04 }], { duration: 380, easing: springEasing() || 'ease-out', fill: 'forwards' });
    document.body.classList.add('k-dragging');
    drag.current = { id, ghost, dx: x - r.left, dy: y - r.top };
    // placeholder starts where the card was
    const col = card.closest<HTMLElement>('.klist')!.dataset.col as ColId;
    let next = card.nextElementSibling as HTMLElement | null;
    while (next && !next.classList.contains('kcard')) next = next.nextElementSibling as HTMLElement | null;
    slotRef.current = { col, before: next?.dataset.id ?? null };
    setSlot(slotRef.current); setDragging({ id, height: r.height });
    dragMove(x, y);
  }
  function dragEnd(cancel: boolean) {
    const d = drag.current; if (!d) return;
    document.body.classList.remove('k-dragging');
    suppressClick.current = true; later(() => (suppressClick.current = false), 50);
    const card = cardEl(d.id), ph = board.current?.querySelector<HTMLElement>('.kph');
    let target: DOMRect;
    if (cancel && card) { card.style.display = ''; target = card.getBoundingClientRect(); card.style.display = 'none'; }
    else target = (ph ?? card ?? d.ghost).getBoundingClientRect();
    const s = slotRef.current;
    const finish = () => {
      d.ghost.remove();
      drag.current = null; slotRef.current = null;
      setDragging(null); setSlot(null);
      if (cancel || !s) return;
      const cs = cardsRef.current, from = cs.find(c => c.id === d.id);
      if (!from) return;
      commit(moveCard(cs, d.id, s.col, s.before), { flash: d.id });
      announce(`${from.title} moved to ${colOf(s.col).name}`);
      if (from.col !== s.col && s.col === 'done') snack('Nice! Card completed 🎉');
    };
    const a = d.ghost.animate([{ left: d.ghost.style.left, top: d.ghost.style.top, rotate: '2.5deg', scale: 1.04 }, { left: target.left + 'px', top: target.top + 'px', rotate: '0deg', scale: 1 }],
      { duration: 360, easing: springEasing() || 'ease-out', fill: 'forwards' });
    a.finished.then(finish, finish);
  }
  function onPointerDown(e: RPointerEvent<HTMLDivElement>) {
    const t = e.target as HTMLElement;
    const card = t.closest<HTMLElement>('.kcard');
    if (!card || e.button !== 0 || t.closest('.kmenu, input, textarea') || drag.current) return;
    const id = card.dataset.id!, sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch';
    let pending = true;
    const hold = touch ? setTimeout(() => { if (pending) { pending = false; startDrag(id, card, sx, sy); } }, 280) : undefined;
    const move = (ev: PointerEvent) => {
      if (pending) {
        const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy);
        if (touch) { if (dist > 8) { clearTimeout(hold); end(); } return; }
        if (dist > 6) { pending = false; startDrag(id, card, ev.clientX, ev.clientY); }
        return;
      }
      if (drag.current) { ev.preventDefault(); dragMove(ev.clientX, ev.clientY); }
    };
    const up = (ev: PointerEvent) => { clearTimeout(hold); if (drag.current) dragEnd(ev.type === 'pointercancel'); end(); };
    const end = () => {
      pending = false;
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      detach.current = () => {};
    };
    detach.current = () => { clearTimeout(hold); end(); };
    addEventListener('pointermove', move, { passive: false });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }

  /* ── menu ── */
  const toggleMenu = (id: string) => (e: MouseEvent<HTMLButtonElement>) => {
    const anchor = e.currentTarget;
    setMenu(m => (m && m.id === id ? null : { id, anchor, focusFirst: e.detail === 0 }));
  };
  const menuKey = (id: string) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setMenu({ id, anchor: e.currentTarget, focusFirst: true }); }
  };
  const closeMenu = (restore: boolean) => { const a = menu?.anchor; setMenu(null); if (restore) a?.focus(); };
  const pick = (a: MenuAction) => {
    if (!menu) return;
    const id = menu.id;
    later(() => closeMenu(true), 90);
    later(() => {
      if ('move' in a) {
        const cs = cardsRef.current, c = cs.find(x => x.id === id);
        if (!c) return;
        commit(moveCard(cs, id, a.move, null), { focus: id, flash: id });
        announce(`${c.title} moved to ${colOf(a.move).name}`);
        if (a.move === 'done') snack('Nice! Card completed 🎉');
      } else if (a.act === 'up' || a.act === 'down') keyMove(id, a.act);
      else if (a.act === 'open') openSheet(id);
      else deleteCard(id);
    }, 120); // after the menu has closed and restored focus
  };

  /* ── sheet ── */
  const openSheet = (id: string) => setSheet({ open: true, id });
  const closeSheet = () => {
    const id = sheet.id;
    setSheet(s => ({ ...s, open: false }));
    later(() => (id ? cardEl(id)?.querySelector<HTMLElement>('.kopen')?.focus() : undefined), 0);
  };
  const sheetCard = cards.find(c => c.id === sheet.id) ?? null;
  const updateCard = (id: string, fn: (c: Card) => Card) => setCards(cs => cs.map(c => (c.id === id ? fn(c) : c)));
  function deleteCard(id: string) {
    const backup = cardsRef.current, c = backup.find(x => x.id === id);
    if (!c) return;
    commit(backup.filter(x => x.id !== id));
    snack(`“${c.title}” deleted`, 'Undo', () => commit(backup, { flash: id }));
  }

  /* ── filters / add ── */
  const toggleIn = <T,>(set: Set<T>, v: T, fn: (s: Set<T>) => void) => {
    const n = new Set(set); if (n.has(v)) n.delete(v); else n.add(v); fn(n);
    return n;
  };
  const countWith = (w: Set<string>, p: Set<Priority>) => cards.filter(c => (!w.size || c.who.some(x => w.has(x))) && (!p.size || p.has(c.priority))
    && (!q || (c.title + ' ' + c.tags.join(' ') + ' ' + c.desc).toLowerCase().includes(q))).length;
  const clearFilters = () => { setWho(new Set()); setPrio(new Set()); setSearch(''); announce('Filters cleared'); };
  const addCard = (col: ColId, title: string) => {
    const id = 'n' + seq.current++;
    commit([...cards, { id, col, title, desc: '', tags: ['Inbox'], priority: 'med', due: 'Dec 22', who: ['Mira Okafor'], checklist: [], comments: 0 }], { flash: id });
    announce(`Card “${title}” added to ${colOf(col).name}`);
  };
  const cancelAdd = (col: ColId) => {
    setAdding(null);
    requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(`.kadd-btn[data-add="${col}"]`)?.focus());
  };

  return (
    <div className="grid gap-4">
      <PageHeader title="Tasks" sub="Holiday sprint · Dec 9 – Dec 22" actions={
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <label className="search h-12 flex-1 sm:flex-none sm:w-64 min-w-0">
            <Icon name="search" className="text-on-surface-variant" />
            <input type="search" placeholder="Search cards" aria-label="Search cards" value={search} onChange={e => setSearch(e.target.value)} />
          </label>
          <Button size="md" variant="filled" icon="add" onClick={() => {
            setAdding('todo');
            requestAnimationFrame(() => board.current?.querySelector('[data-addwrap="todo"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
          }}>New card</Button>
        </div>
      } />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
        <span className="label-caps mr-1">People</span>
        {people.map(p => (
          <Chip key={p.name} className="pl-1.5!" selected={who.has(p.name)} onClick={() => { const n = toggleIn(who, p.name, setWho); announce(`${countWith(n, prio)} cards shown`); }}>
            <Avatar name={p.name} shape={p.shape} tone={p.tone} className="w-6 h-6 mr-1.5" />{p.name.split(' ')[0]}
          </Chip>
        ))}
        <span className="label-caps ml-3 mr-1">Priority</span>
        {(Object.keys(priorities) as Priority[]).map(k => (
          <Chip key={k} selected={prio.has(k)} onClick={() => { const n = toggleIn(prio, k, setPrio); announce(`${countWith(who, n)} cards shown`); }}>{priorities[k].label}</Chip>
        ))}
        <Button size="xs" variant="text" className={cn('ml-1', !filtered && 'hidden')} onClick={clearFilters}>Clear</Button>
      </div>
      <p id="kbdHelp" className="sr-only">Press Enter to open the card. Use Alt with the arrow keys to move it: up and down within the column, left and right between columns.</p>
      <div ref={board} className="board" onPointerDown={onPointerDown}
        onClickCapture={e => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); } }}>
        {columns.map(col => {
          const list = colCards(cards, col.id), total = cards.filter(c => c.col === col.id).length;
          const ph = dragId && slot && slot.col === col.id
            ? <li key="__ph" className="kph" aria-hidden="true" style={{ height: dragging?.height }} /> : null;
          const items: ReactNode[] = [];
          list.forEach(c => {
            if (ph && slot!.before === c.id) items.push(ph);
            items.push(<KanbanCard key={c.id} c={c} hidden={c.id === dragId} menuOpen={menu?.id === c.id}
              onOpen={() => openSheet(c.id)} onMenu={toggleMenu(c.id)} onMenuKey={menuKey(c.id)} onMoveKey={dir => keyMove(c.id, dir)} />);
          });
          if (ph && (!slot!.before || !list.some(c => c.id === slot!.before))) items.push(ph);
          return (
            <section key={col.id} className={cn('kcol', dragId && slot?.col === col.id && 'drop-target')} data-col={col.id} aria-labelledby={`col-${col.id}`}>
              <header className="flex items-center gap-3 px-2 pt-1 pb-3">
                <span className="relative w-9 h-9 grid place-items-center flex-none" aria-hidden="true">
                  <Shape shape={col.shape} fill={TONE[col.tone].fill} className="absolute inset-0 w-full h-full" />
                  <Icon name={col.icon} className="relative text-[18px]" style={{ color: TONE[col.tone].ink }} />
                </span>
                <h2 className="headline text-lg flex-1 min-w-0 truncate" id={`col-${col.id}`}>{col.name}</h2>
                <span className="min-w-7 h-7 px-2 rounded-full grid place-items-center text-sm font-bold" style={{ background: TONE[col.tone].fill, color: TONE[col.tone].ink }} aria-label={`${total} cards`}>
                  {list.length !== total ? `${list.length}/` : ''}{total}
                </span>
                <IconButton icon="add" label={`Add card to ${col.name}`} data-tip="Add card" onClick={() => setAdding(col.id)} />
              </header>
              <ol className="klist" data-col={col.id} aria-label={`${col.name} cards`}>{items}</ol>
              <div className="kadd" data-addwrap={col.id}>
                {adding === col.id
                  ? <AddForm key={col.id} col={col.id} onAdd={t => addCard(col.id, t)} onCancel={() => cancelAdd(col.id)} />
                  : <button type="button" className="kadd-btn sl spring" data-add={col.id} onClick={() => setAdding(col.id)}><Icon name="add" />Add card</button>}
              </div>
            </section>
          );
        })}
      </div>

      <CardMenu anchor={menu?.anchor ?? null} col={cards.find(c => c.id === menu?.id)?.col ?? null} focusFirst={!!menu?.focusFirst} onClose={closeMenu} onPick={pick} />
      <CardSheet open={sheet.open} card={sheetCard} onClose={closeSheet}
        onStatus={col => {
          if (!sheetCard) return;
          commit(moveCard(cards, sheetCard.id, col, null), { flash: sheetCard.id });
          announce(`Moved to ${colOf(col).name}`);
        }}
        onToggleItem={(i, done) => {
          if (!sheetCard) return;
          const checklist = sheetCard.checklist.map((it, k) => (k === i ? { ...it, done } : it));
          updateCard(sheetCard.id, c => ({ ...c, checklist }));
          if (checklist.every(x => x.done)) snack('Checklist complete ✨');
        }}
        onComment={() => { if (sheetCard) { updateCard(sheetCard.id, c => ({ ...c, comments: c.comments + 1 })); snack('Comment posted'); } }}
        onDelete={() => { if (sheetCard) { const id = sheetCard.id; closeSheet(); deleteCard(id); } }} />
    </div>
  );
}
