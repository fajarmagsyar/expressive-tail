'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useShell } from '../components/layout/ShellContext';
import { AgendaView } from '../components/calendar/AgendaView';
import { addDays, cal, fmtLong, H0, HH, monthLabel, parse, sortDay, startOfWeek, ymd } from '../components/calendar/dates';
import { EventDialog, type EventDraft } from '../components/calendar/EventDialog';
import { EventSheet } from '../components/calendar/EventSheet';
import { MiniMonth } from '../components/calendar/MiniMonth';
import { MonthView } from '../components/calendar/MonthView';
import { TONE } from '../components/calendar/tone';
import { WeekView } from '../components/calendar/WeekView';
import { Button, ConnectedGroup, Icon, IconButton, useSnackbar } from '../components/ui';
import { calendars, sampleEvents, type CalEvent, type CalId } from '../data/calendar';
import { enter } from '../lib/motion';

type View = 'month' | 'week' | 'agenda';
const VIEWS: { value: View; label: string }[] = [{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }, { value: 'agenda', label: 'Agenda' }];

const titleFor = (view: View, cursor: Date) => {
  if (view !== 'week') return monthLabel(cursor);
  const s = startOfWeek(cursor), e = addDays(s, 6);
  return s.getMonth() === e.getMonth()
    ? `${s.toLocaleDateString('en-US', { month: 'short' })} ${s.getDate()}–${e.getDate()}`
    : `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};
const minutesNow = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

/**
 * "Today" depends on the visitor's clock, so it is only read after mount: the server (and the first
 * client render) get a neutral frame, then the live calendar replaces it.
 */
export default function Calendar() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => { const t = new Date(); t.setHours(0, 0, 0, 0); setToday(t); }, []);
  return today ? <CalendarApp today={today} /> : <CalendarFrame />;
}

function CalendarFrame() {
  return (
    <div className="cal-page grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] items-start" aria-busy="true">
      <aside className="hidden lg:flex flex-col gap-4" aria-hidden="true">
        <div className="h-14" />
        <div className="card bg-surface-container-low h-[340px]" />
        <div className="card bg-surface-container-low h-[200px]" />
      </aside>
      <section className="card bg-surface-container-low p-4 sm:p-6 min-w-0">
        <h1 className="display text-[clamp(32px,4vw,52px)] mb-5 outline-none" tabIndex={-1} data-page-title>Calendar</h1>
        <div className="min-h-[60vh]" />
      </section>
    </div>
  );
}

function CalendarApp({ today }: { today: Date }) {
  const { params, announce } = useShell();
  const snack = useSnackbar();
  const TODAY = ymd(today);
  const [events, setEvents] = useState<CalEvent[]>(() => sampleEvents(today));
  const [cursor, setCursor] = useState(() => new Date(today));
  const [miniCursor, setMiniCursor] = useState(() => new Date(today));
  const [selected, setSelected] = useState(TODAY);
  const [view, setView] = useState<View>('month');
  const [enabled, setEnabled] = useState<Set<CalId>>(() => new Set(calendars.map(c => c.id)));
  const [dialog, setDialog] = useState<{ open: boolean; editing: string | null }>({ open: false, editing: null });
  const [draft, setDraft] = useState<EventDraft>({ title: '', date: TODAY, start: '10:00', end: '11:00', allDay: false, cal: 'work', note: '' });
  const [sheet, setSheet] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  const [nowMin, setNowMin] = useState(minutesNow); // client-only component, so reading the clock here is safe
  const [anim, setAnim] = useState<{ dir: 'prev' | 'next'; n: number } | null>(null);

  const seq = useRef(1000);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  const viewRef = useRef<HTMLDivElement>(null);
  const weekRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  /** DOM work to do after the next commit (focus a day, pop a new event). */
  const after = useRef<{ focus?: string; pop?: string }>({});

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  // keep the now-line fresh
  useEffect(() => { const t = setInterval(() => setNowMin(minutesNow()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const a = after.current; after.current = {};
    if (a.focus) rootRef.current?.querySelector<HTMLElement>(a.focus)?.focus();
    if (a.pop) enter(viewRef.current?.querySelector(`[data-evt="${a.pop}"]`) ?? null, 0, { opacity: 0, scale: 0.6, translate: '0 0' });
  });
  useEffect(() => { if (anim) enter(viewRef.current, 0, { opacity: 0, translate: anim.dir === 'prev' ? '-24px 0' : '24px 0', scale: 1 }); }, [anim]);
  // week view: scroll to around the current time
  const weekKey = view === 'week' ? ymd(startOfWeek(cursor)) : '';
  useEffect(() => {
    if (weekRef.current) weekRef.current.scrollTop = Math.max(0, ((Math.min(nowMin, 17 * 60) - H0 * 60) / 60) * HH - 120);
  }, [weekKey]);

  const visible = useMemo(() => events.filter(e => enabled.has(e.cal)), [events, enabled]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    visible.forEach(e => { const l = m.get(e.date); if (l) l.push(e); else m.set(e.date, [e]); });
    m.forEach(l => l.sort(sortDay));
    return m;
  }, [visible]);
  const onDay = (key: string) => byDay.get(key) ?? [];
  const has = useMemo(() => new Set(visible.map(e => e.date)), [visible]);
  const title = titleFor(view, cursor);

  /* ── navigation ── */
  const step = (dir: number) => {
    const next = view === 'week' ? addDays(cursor, 7 * dir) : new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1);
    if (view !== 'week') setSelected(next.getMonth() === today.getMonth() && next.getFullYear() === today.getFullYear() ? TODAY : ymd(next));
    setCursor(next); setMiniCursor(new Date(next));
    setAnim(a => ({ dir: dir < 0 ? 'prev' : 'next', n: (a?.n ?? 0) + 1 }));
    announce(titleFor(view, next));
  };
  const select = (key: string, { focus = false, jump = true, inView = view }: { focus?: boolean; jump?: boolean; inView?: View } = {}) => {
    const d = parse(key);
    setSelected(key);
    if (jump && (d.getMonth() !== cursor.getMonth() || d.getFullYear() !== cursor.getFullYear() || inView === 'week')) setCursor(new Date(d));
    setMiniCursor(new Date(d));
    if (focus && inView === 'month') after.current.focus = `.dnum[data-day="${key}"]`;
  };
  const changeView = (v: View) => {
    setView(v);
    if (v === 'week') setCursor(parse(selected));
    setAnim(a => ({ dir: 'next', n: (a?.n ?? 0) + 1 }));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const delta = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key];
    if (!delta && e.key !== 'PageUp' && e.key !== 'PageDown') return;
    const t = e.target as HTMLElement, dn = t.closest<HTMLElement>('.dnum'), md = t.closest<HTMLElement>('.mday');
    if (!dn && !md) return;
    e.preventDefault();
    const cur = parse(dn ? dn.dataset.day! : md!.dataset.mday!);
    const next = e.key === 'PageUp' ? new Date(cur.getFullYear(), cur.getMonth() - 1, cur.getDate())
      : e.key === 'PageDown' ? new Date(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()) : addDays(cur, delta);
    const k = ymd(next);
    select(k);
    after.current.focus = dn ? `.dnum[data-day="${k}"]` : `[data-mday="${k}"]`;
    announce(fmtLong(next));
  };

  /* ── create / edit ── */
  const openCreate = (date: string, ev: CalEvent | null = null, slot?: number) => {
    setDraft({
      title: ev ? ev.title : '', date: ev ? ev.date : date, allDay: ev ? ev.allDay : false,
      start: slot !== undefined ? `${String(slot).padStart(2, '0')}:00` : ev?.start ?? '10:00',
      end: slot !== undefined ? `${String(slot + 1).padStart(2, '0')}:00` : ev?.end ?? '11:00',
      note: ev ? ev.note : '', cal: ev ? ev.cal : 'work',
    });
    setDialog({ open: true, editing: ev ? ev.id : null });
  };
  const save = () => {
    const data = { title: draft.title.trim(), date: draft.date, allDay: draft.allDay, start: draft.allDay ? null : draft.start, end: draft.allDay ? null : draft.end, cal: draft.cal, note: draft.note.trim() };
    const id = dialog.editing ?? 'n' + seq.current++;
    setEvents(es => (dialog.editing ? es.map(e => (e.id === id ? { ...e, ...data } : e)) : [...es, { id, ...data }]));
    setDialog(d => ({ ...d, open: false }));
    select(data.date);
    snack(dialog.editing ? 'Event updated' : `“${data.title}” added to ${parse(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
    after.current.pop = id;
  };

  // deep link: /calendar?new=1 opens the create dialog
  const wantsNew = params.get('new');
  useEffect(() => { if (wantsNew) later(() => openCreate(TODAY), 50); }, [wantsNew]);

  /* ── details ── */
  const sheetEvent = events.find(e => e.id === sheet.id) ?? null;
  const editFromSheet = () => {
    const e = sheetEvent; if (!e) return;
    setSheet(s => ({ ...s, open: false }));
    later(() => openCreate(e.date, e), 60);
  };
  const deleteFromSheet = () => {
    const e = sheetEvent; if (!e) return;
    const backup = events;
    setEvents(es => es.filter(x => x.id !== e.id));
    setSheet(s => ({ ...s, open: false }));
    snack(`“${e.title}” deleted`, 'Undo', () => setEvents(backup));
  };
  const openDetails = (id: string) => setSheet({ open: true, id });

  const toggleCal = (id: CalId, on: boolean) => {
    setEnabled(s => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
    announce(`${cal(id).name} calendar ${on ? 'shown' : 'hidden'}`);
  };

  return (
    <div ref={rootRef} className="cal-page grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] items-start" onKeyDown={onKeyDown}>
      <aside className="hidden lg:flex flex-col gap-4 sticky top-[96px]" aria-label="Calendar tools">
        <button type="button" className="fab tertiary ext sl spring self-start" onClick={() => openCreate(selected)}><Icon name="add" /><span className="fab-lab">Create event</span></button>
        <MiniMonth cursor={miniCursor} today={TODAY} selected={selected} has={has}
          onStep={dir => setMiniCursor(m => new Date(m.getFullYear(), m.getMonth() + dir, 1))}
          onSelect={k => { select(k); after.current.focus = `[data-mday="${k}"]`; }} />
        <section className="card bg-surface-container-low p-5" aria-labelledby="calsTitle">
          <h2 className="label-caps mb-2" id="calsTitle">My calendars</h2>
          <div className="flex flex-col">
            {calendars.map(c => (
              <label key={c.id} className="flex items-center gap-1 rounded-full pr-3 cursor-pointer hover:bg-surface-container-highest">
                <span className="cb calcb" style={{ '--cb-c': TONE[c.tone].strong, '--cb-ink': TONE[c.tone].fill } as CSSProperties}>
                  <input type="checkbox" checked={enabled.has(c.id)} aria-label={`Show ${c.name} calendar`} onChange={e => toggleCal(c.id, e.target.checked)} />
                  <span className="box"><Icon name="check" /></span>
                </span>
                <span className="flex-1 font-medium">{c.name}</span>
                <span className="text-xs text-on-surface-variant tabular-nums">{events.filter(e => e.cal === c.id).length}</span>
              </label>
            ))}
          </div>
        </section>
      </aside>

      <section className="card bg-surface-container-low p-4 sm:p-6 min-w-0" aria-labelledby="calTitle">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <h1 className="display text-[clamp(32px,4vw,52px)] mr-auto min-w-0 outline-none" id="calTitle" tabIndex={-1} data-page-title>{title}</h1>
          <div className="flex items-center gap-1">
            <IconButton icon="chevron_left" label="Previous" size="md" data-tip="Previous" onClick={() => step(-1)} />
            <Button variant="outlined" onClick={() => { setCursor(new Date(today)); select(TODAY, { jump: false }); announce('Today'); }}>Today</Button>
            <IconButton icon="chevron_right" label="Next" size="md" data-tip="Next" onClick={() => step(1)} />
            <IconButton icon="add" label="Create event" size="md" variant="filled" className="lg:hidden ml-1" data-tip="Create event" onClick={() => openCreate(selected)} />
          </div>
          <ConnectedGroup options={VIEWS} value={view} onChange={changeView} showCheck label="View" />
        </div>
        <div ref={viewRef}>
          {view === 'month' && (
            <MonthView cursor={cursor} today={TODAY} selected={selected} onDay={onDay} onOpenEvent={openDetails}
              onSelectDay={k => select(k, { focus: true })}
              onCellCreate={k => { setSelected(k); openCreate(k); }}
              onMore={k => { select(k, { inView: 'week' }); setView('week'); }}
              onCreateOn={k => openCreate(k)} />
          )}
          {view === 'week' && (
            <WeekView cursor={cursor} today={TODAY} selected={selected} nowMin={nowMin} onDay={onDay} onOpenEvent={openDetails} scrollRef={weekRef}
              onSelectDay={k => select(k, { jump: false })}
              onSlotCreate={(k, h) => openCreate(k, null, h)} />
          )}
          {view === 'agenda' && <AgendaView cursor={cursor} today={TODAY} onDay={onDay} onOpenEvent={openDetails} />}
        </div>
      </section>

      <EventDialog open={dialog.open} editing={!!dialog.editing} draft={draft} onChange={setDraft} onSave={save} onClose={() => setDialog(d => ({ ...d, open: false }))} />
      <EventSheet open={sheet.open} event={sheetEvent} onClose={() => setSheet(s => ({ ...s, open: false }))} onEdit={editFromSheet} onDelete={deleteFromSheet} />
    </div>
  );
}
