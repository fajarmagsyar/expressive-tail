import './calendar.css';
import { shapePath } from 'expressivetail';
import { $, $$, TONE, esc, enter, snack, hydrate, announce, openModal, closeModal, sw } from '../lib/ui.js';
import { calendars, sampleEvents, ymd } from '../data/calendar.js';

export const title = 'Calendar';

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DOW_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const H0 = 7, H1 = 21, HH = 52; // week grid hours and px per hour
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dow = d => (d.getDay() + 6) % 7;
const startOfWeek = d => addDays(d, -dow(d));
const fmtLong = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const cal = id => calendars.find(c => c.id === id);
const timeLabel = e => (e.allDay ? 'All day' : `${e.start}–${e.end}`);
const cookie = (cls = '') => `<svg viewBox="0 0 48 48" class="absolute inset-0 w-full h-full ${cls}" aria-hidden="true"><path d="${shapePath('cookie9')}" fill="var(--md-primary)"/></svg>`;

export default function render(main, ctx) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const TODAY = ymd(today);
  let events = sampleEvents();
  let cursor = new Date(today), selected = TODAY, view = 'month';
  const enabled = new Set(calendars.map(c => c.id));
  let editing = null;
  let seq = 1000;

  main.innerHTML = `
  <div class="cal-page grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
    <aside class="hidden lg:flex flex-col gap-4 sticky top-[96px]" aria-label="Calendar tools">
      <button class="fab tertiary ext sl spring self-start" data-create><span class="ms" aria-hidden="true">add</span><span class="fab-lab">Create event</span></button>
      <section class="card bg-surface-container-low p-5" aria-labelledby="miniTitle">
        <div class="flex items-center justify-between mb-3">
          <h2 class="headline text-lg" id="miniTitle"></h2>
          <div class="flex"><button class="ibtn v-standard sl spring" data-mini="-1" aria-label="Previous month" data-tip="Previous month"><span class="ms" aria-hidden="true">chevron_left</span></button>
          <button class="ibtn v-standard sl spring" data-mini="1" aria-label="Next month" data-tip="Next month"><span class="ms" aria-hidden="true">chevron_right</span></button></div>
        </div>
        <div id="mini" role="grid" aria-labelledby="miniTitle"></div>
      </section>
      <section class="card bg-surface-container-low p-5" aria-labelledby="calsTitle">
        <h2 class="label-caps mb-2" id="calsTitle">My calendars</h2>
        <div class="flex flex-col" id="calList"></div>
      </section>
    </aside>

    <section class="card bg-surface-container-low p-4 sm:p-6 min-w-0" aria-labelledby="calTitle">
      <div class="flex flex-wrap items-center gap-3 mb-5">
        <h1 class="display text-[clamp(32px,4vw,52px)] mr-auto min-w-0" id="calTitle" tabindex="-1" data-page-title></h1>
        <div class="flex items-center gap-1">
          <button class="ibtn md v-standard sl spring" data-nav-step="-1" aria-label="Previous" data-tip="Previous"><span class="ms" aria-hidden="true">chevron_left</span></button>
          <button class="btn btn-sm v-outlined sl spring" id="todayBtn">Today</button>
          <button class="ibtn md v-standard sl spring" data-nav-step="1" aria-label="Next" data-tip="Next"><span class="ms" aria-hidden="true">chevron_right</span></button>
          <button class="ibtn md v-filled sl spring lg:hidden ml-1" data-create aria-label="Create event" data-tip="Create event"><span class="ms" aria-hidden="true">add</span></button>
        </div>
        <div class="cgroup" data-single role="group" aria-label="View" id="viewGroup">
          <button class="sl spring" aria-pressed="true" data-view="month"><span class="ms sel" aria-hidden="true">check</span>Month</button>
          <button class="sl spring" aria-pressed="false" data-view="week">Week</button>
          <button class="sl spring" aria-pressed="false" data-view="agenda">Agenda</button>
        </div>
      </div>
      <div id="calView"></div>
    </section>
  </div>

  <!-- event dialog -->
  <div class="dialog" id="evtDialog" role="dialog" aria-modal="true" aria-labelledby="evtDlgTitle" inert>
    <div class="flex items-center gap-4 mb-6">
      <span class="relative w-14 h-14 grid place-items-center flex-none" aria-hidden="true"><svg viewBox="0 0 48 48" class="absolute inset-0 w-full h-full"><path data-shape="cookie12" fill="var(--md-primary-container)"/></svg><span class="ms filled relative text-on-primary-container">event</span></span>
      <h2 class="headline text-2xl" id="evtDlgTitle">New event</h2>
    </div>
    <form id="evtForm" class="flex flex-col gap-4">
      <label class="tf filled"><input name="title" placeholder=" " required /><span>Title</span></label>
      <div class="grid grid-cols-1 sm:grid-cols-[1.3fr_1fr_1fr] gap-3">
        <label class="tf filled"><input name="date" type="date" placeholder=" " required /><span>Date</span></label>
        <label class="tf filled"><input name="start" type="time" placeholder=" " value="10:00" /><span>Starts</span></label>
        <label class="tf filled"><input name="end" type="time" placeholder=" " value="11:00" /><span>Ends</span></label>
      </div>
      <div class="flex items-center justify-between gap-3"><span class="font-semibold" id="allDayLbl">All day</span>
        <label class="sw"><input type="checkbox" role="switch" name="allDay" aria-labelledby="allDayLbl" /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label></div>
      <fieldset>
        <legend class="label-caps mb-1">Calendar</legend>
        <div class="grid grid-cols-2 gap-x-2">${calendars.map((c, i) => `
          <label class="flex items-center gap-1 cursor-pointer rounded-full pr-3 hover:bg-surface-container-highest"><span class="rb calrb" style="--cb-c:${TONE[c.tone].strong}"><input type="radio" name="cal" value="${c.id}" ${i === 0 ? 'checked' : ''} /><span class="dot"></span></span>${c.name}</label>`).join('')}</div>
      </fieldset>
      <label class="tf filled"><textarea name="note" rows="2" placeholder=" "></textarea><span>Notes</span></label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" class="btn btn-sm v-text sl spring" data-close>Cancel</button>
        <button type="submit" class="btn btn-sm v-filled sl spring"><span class="ms" aria-hidden="true">check</span>Save</button>
      </div>
    </form>
  </div>

  <!-- event details sheet -->
  <aside class="sheet" id="evtSheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" inert></aside>`;
  hydrate(main, ctx);

  const viewEl = $('#calView', main), titleEl = $('#calTitle', main), dlg = $('#evtDialog', main), form = $('#evtForm', main), sheet = $('#evtSheet', main);
  const visible = () => events.filter(e => enabled.has(e.cal));
  const onDay = d => visible().filter(e => e.date === d).sort((a, b) => (a.allDay ? -1 : b.allDay ? 1 : toMin(a.start) - toMin(b.start)));
  const pillStyle = e => `background:${TONE[cal(e.cal).tone].fill};color:${TONE[cal(e.cal).tone].ink}`;

  /* ═════════ month ═════════ */
  function monthView() {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = startOfWeek(first);
    const label = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    let rows = '';
    for (let w = 0; w < 6; w++) {
      let cells = '';
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, w * 7 + i), key = ymd(d), list = onDay(key);
        const out = d.getMonth() !== cursor.getMonth(), isToday = key === TODAY, isSel = key === selected;
        const shown = list.slice(0, 3), more = list.length - shown.length;
        cells += `
          <div role="gridcell" class="mcell ${out ? 'out' : ''} ${isSel ? 'sel' : ''}" data-date="${key}" aria-selected="${isSel}">
            <button class="dnum ${isToday ? 'today' : ''}" data-day="${key}" tabindex="${isSel ? 0 : -1}"
              aria-label="${fmtLong(d)}${isToday ? ', today' : ''}, ${list.length ? list.length + ' event' + (list.length > 1 ? 's' : '') : 'no events'}">${isToday ? cookie('spin-slow') : ''}<span class="relative">${d.getDate()}</span></button>
            <div class="evts">${shown.map(e => `<button class="evt sl" data-evt="${e.id}" style="${pillStyle(e)}" aria-label="${esc(e.title)}, ${timeLabel(e)}"><span class="evt-t">${e.allDay ? '' : e.start + ' '}</span>${esc(e.title)}</button>`).join('')}
              ${more > 0 ? `<button class="more sl" data-more="${key}" aria-label="${more} more events on ${fmtLong(d)}">+${more} more</button>` : ''}</div>
            <div class="dots" aria-hidden="true">${list.slice(0, 4).map(e => `<i style="background:${TONE[cal(e.cal).tone].strong}"></i>`).join('')}</div>
          </div>`;
      }
      rows += `<div role="row" class="mrow">${cells}</div>`;
    }
    viewEl.innerHTML = `
      <div role="grid" aria-label="${label}" class="month" id="monthGrid">
        <div role="row" class="mrow mhead">${DOW.map((d, i) => `<div role="columnheader" aria-label="${DOW_LONG[i]}">${d}</div>`).join('')}</div>
        ${rows}
      </div>
      <section class="mt-5" aria-live="polite" id="dayPanel"></section>`;
    dayPanel();
  }
  function dayPanel() {
    const p = $('#dayPanel', viewEl); if (!p) return;
    const d = parse(selected), list = onDay(selected);
    p.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-3">
        <h2 class="headline text-xl">${selected === TODAY ? 'Today · ' : ''}${d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
        <button class="btn btn-sm v-tonal sl spring flex-none" data-create-on="${selected}"><span class="ms" aria-hidden="true">add</span>Add event</button>
      </div>
      ${list.length ? `<ul class="xlist">${list.map(agendaRow).join('')}</ul>` : `<p class="text-on-surface-variant px-2 py-4">Nothing planned. Enjoy the free time 🌸</p>`}`;
  }
  const agendaRow = e => `
    <li><button class="w-full flex items-center gap-4 px-4 py-3 bg-surface-container text-left sl spring" data-evt="${e.id}">
      <span class="w-1.5 self-stretch rounded-full flex-none" style="background:${TONE[cal(e.cal).tone].strong}" aria-hidden="true"></span>
      <span class="w-[5.5rem] sm:w-24 flex-none text-xs sm:text-sm font-semibold tabular-nums">${timeLabel(e)}</span>
      <span class="flex-1 min-w-0 font-medium truncate">${esc(e.title)}</span>
      <span class="text-xs font-semibold px-2.5 h-6 rounded-full hidden sm:grid place-items-center flex-none" style="${pillStyle(e)}">${cal(e.cal).name}</span>
    </button></li>`;

  /* ═════════ week ═════════ */
  function weekView() {
    const s = startOfWeek(cursor);
    const days = [...Array(7)].map((_, i) => addDays(s, i));
    const hours = [...Array(H1 - H0)].map((_, i) => H0 + i);
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const col = d => {
      const key = ymd(d), list = onDay(key).filter(e => !e.allDay);
      // simple lane layout for overlaps
      const lanes = [];
      list.forEach(e => { let l = lanes.findIndex(end => end <= toMin(e.start)); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = toMin(e.end); e._lane = l; });
      const n = Math.max(1, lanes.length);
      return `<div class="wcol ${key === TODAY ? 'is-today' : ''}" data-date="${key}" role="gridcell" aria-label="${fmtLong(d)}">
        ${list.map(e => {
          const top = ((Math.max(toMin(e.start), H0 * 60) - H0 * 60) / 60) * HH, h = Math.max(22, ((toMin(e.end) - toMin(e.start)) / 60) * HH - 3);
          return `<button class="wevt sl spring" data-evt="${e.id}" style="top:${top}px;height:${h}px;left:calc(${(e._lane / n) * 100}% + 2px);width:calc(${100 / n}% - 4px);${pillStyle(e)};--bar:${TONE[cal(e.cal).tone].strong}" aria-label="${esc(e.title)}, ${timeLabel(e)}">
            <span class="font-semibold block truncate">${esc(e.title)}</span>${h > 36 ? `<span class="block text-[11px] opacity-80">${timeLabel(e)}</span>` : ''}</button>`;
        }).join('')}
        ${key === TODAY && nowMin >= H0 * 60 && nowMin <= H1 * 60 ? `<div class="nowline" style="top:${((nowMin - H0 * 60) / 60) * HH}px" aria-label="Current time"></div>` : ''}
      </div>`;
    };
    viewEl.innerHTML = `
      <div class="week" role="grid" aria-label="Week of ${days[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}">
        <div class="whead" role="row">
          <div aria-hidden="true"></div>
          ${days.map((d, i) => { const key = ymd(d); return `<button class="wday ${key === TODAY ? 'today' : ''} ${key === selected ? 'sel' : ''}" data-day="${key}" role="columnheader" aria-label="${fmtLong(d)}"><span class="text-xs font-semibold text-on-surface-variant">${DOW[i]}</span><span class="wnum">${key === TODAY ? cookie() : ''}<span class="relative">${d.getDate()}</span></span></button>`; }).join('')}
        </div>
        <div class="wallday" role="row">
          <div class="text-[11px] text-on-surface-variant text-right pr-2 pt-1">all-day</div>
          ${days.map(d => `<div class="flex flex-col gap-0.5 p-0.5" role="gridcell">${onDay(ymd(d)).filter(e => e.allDay).map(e => `<button class="evt sl" data-evt="${e.id}" style="${pillStyle(e)}">${esc(e.title)}</button>`).join('')}</div>`).join('')}
        </div>
        <div class="wbody" style="height:${(H1 - H0) * HH}px">
          <div class="whours" aria-hidden="true">${hours.map(h => `<span style="top:${(h - H0) * HH}px">${String(h).padStart(2, '0')}:00</span>`).join('')}</div>
          <div class="wgrid" role="row" style="background-size: 100% ${HH}px">${days.map(col).join('')}</div>
        </div>
      </div>`;
    const wb = $('.week', viewEl);
    wb.scrollTop = Math.max(0, ((Math.min(nowMin, 17 * 60) - H0 * 60) / 60) * HH - 120);
  }

  /* ═════════ agenda ═════════ */
  function agendaView() {
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const end = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    let html = '';
    for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
      const key = ymd(d), list = onDay(key);
      if (!list.length) continue;
      html += `
        <li class="flex gap-4 py-3">
          <div class="w-14 flex-none text-center">
            <div class="text-xs font-semibold text-on-surface-variant">${DOW[dow(d)]}</div>
            <div class="relative w-12 h-12 mx-auto grid place-items-center headline text-xl ${key === TODAY ? 'text-on-primary' : ''}">${key === TODAY ? cookie() : ''}<span class="relative">${d.getDate()}</span></div>
          </div>
          <ul class="xlist flex-1 min-w-0" aria-label="${fmtLong(d)}">${list.map(agendaRow).join('')}</ul>
        </li>`;
    }
    viewEl.innerHTML = html ? `<ol class="divide-y divide-outline-variant/50">${html}</ol>` : `<p class="text-on-surface-variant p-6">No events this month.</p>`;
  }

  /* ═════════ mini month + calendar list ═════════ */
  let miniCursor = new Date(today);
  function mini() {
    $('#miniTitle', main).textContent = miniCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const first = new Date(miniCursor.getFullYear(), miniCursor.getMonth(), 1), start = startOfWeek(first);
    const has = new Set(visible().map(e => e.date));
    let html = `<div role="row" class="grid grid-cols-7 text-center text-[11px] font-semibold text-on-surface-variant mb-1">${DOW.map((d, i) => `<span role="columnheader" aria-label="${DOW_LONG[i]}">${d[0]}</span>`).join('')}</div>`;
    for (let w = 0; w < 6; w++) {
      html += '<div role="row" class="grid grid-cols-7">';
      for (let i = 0; i < 7; i++) {
        const d = addDays(start, w * 7 + i), key = ymd(d);
        const out = d.getMonth() !== miniCursor.getMonth();
        html += `<span role="gridcell"><button class="mday ${out ? 'out' : ''} ${key === TODAY ? 'today' : ''} ${key === selected ? 'sel' : ''}" data-mday="${key}" tabindex="${key === selected ? 0 : -1}" aria-label="${fmtLong(d)}${has.has(key) ? ', has events' : ''}" aria-pressed="${key === selected}">${key === TODAY ? cookie() : ''}<span class="relative">${d.getDate()}</span>${has.has(key) ? '<i aria-hidden="true"></i>' : ''}</button></span>`;
      }
      html += '</div>';
    }
    $('#mini', main).innerHTML = html;
  }
  $('#calList', main).innerHTML = calendars.map(c => `
    <label class="flex items-center gap-1 rounded-full pr-3 cursor-pointer hover:bg-surface-container-highest">
      <span class="cb calcb" style="--cb-c:${TONE[c.tone].strong};--cb-ink:${TONE[c.tone].fill}"><input type="checkbox" checked data-cal="${c.id}" aria-label="Show ${c.name} calendar" /><span class="box"><span class="ms" aria-hidden="true">check</span></span></span>
      <span class="flex-1 font-medium">${c.name}</span><span class="text-xs text-on-surface-variant tabular-nums" data-count="${c.id}"></span>
    </label>`).join('');

  /* ═════════ render orchestration ═════════ */
  function draw(animate = false) {
    if (view === 'week') {
      const s = startOfWeek(cursor), e = addDays(s, 6);
      titleEl.textContent = s.getMonth() === e.getMonth()
        ? `${s.toLocaleDateString('en-US', { month: 'short' })} ${s.getDate()}–${e.getDate()}`
        : `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    } else titleEl.textContent = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    ({ month: monthView, week: weekView, agenda: agendaView })[view]();
    mini();
    calendars.forEach(c => { const n = events.filter(e => e.cal === c.id).length; const el = $(`[data-count="${c.id}"]`, main); if (el) el.textContent = n; });
    if (animate) enter(viewEl, 0, { opacity: 0, translate: animate === 'prev' ? '-24px 0' : '24px 0', scale: 1 });
  }
  const step = dir => {
    if (view === 'week') cursor = addDays(cursor, 7 * dir);
    else cursor = new Date(cursor.getFullYear(), cursor.getMonth() + dir, 1);
    if (view !== 'week') { const s = new Date(cursor.getFullYear(), cursor.getMonth(), 1); selected = cursor.getMonth() === today.getMonth() && cursor.getFullYear() === today.getFullYear() ? TODAY : ymd(s); }
    miniCursor = new Date(cursor);
    draw(dir < 0 ? 'prev' : 'next');
    announce(titleEl.textContent);
  };
  const select = (key, { focus = false, jump = true } = {}) => {
    const d = parse(key);
    selected = key;
    if (jump && (d.getMonth() !== cursor.getMonth() || d.getFullYear() !== cursor.getFullYear() || view === 'week')) cursor = new Date(d);
    miniCursor = new Date(d);
    draw();
    if (focus) (view === 'month' ? $(`.dnum[data-day="${key}"]`, viewEl) : null)?.focus();
  };

  /* ═════════ dialog + sheet ═════════ */
  function openCreate(date = selected, ev = null) {
    editing = ev;
    $('#evtDlgTitle', main).textContent = ev ? 'Edit event' : 'New event';
    form.reset();
    form.title.value = ev ? ev.title : '';
    form.date.value = ev ? ev.date : date;
    form.allDay.checked = ev ? ev.allDay : false;
    form.start.value = ev && ev.start ? ev.start : '10:00';
    form.end.value = ev && ev.end ? ev.end : '11:00';
    form.note.value = ev ? ev.note || '' : '';
    $$('input[name="cal"]', form).forEach(r => (r.checked = r.value === (ev ? ev.cal : 'work')));
    syncAllDay();
    openModal(dlg, { initial: form.title });
  }
  const syncAllDay = () => { form.start.disabled = form.end.disabled = form.allDay.checked; form.start.closest('.tf').style.opacity = form.end.closest('.tf').style.opacity = form.allDay.checked ? 0.4 : 1; };
  form.allDay.addEventListener('change', syncAllDay);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.allDay.checked && form.end.value <= form.start.value) { form.end.setCustomValidity('End must be after start'); form.end.reportValidity(); return; }
    form.end.setCustomValidity('');
    const data = { title: form.title.value.trim(), date: form.date.value, allDay: form.allDay.checked, start: form.allDay.checked ? null : form.start.value, end: form.allDay.checked ? null : form.end.value, cal: form.cal.value, note: form.note.value.trim() };
    if (editing) Object.assign(editing, data); else events.push({ id: 'n' + seq++, ...data });
    closeModal(dlg);
    select(data.date);
    snack(editing ? 'Event updated' : `“${data.title}” added to ${parse(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
    const el = $(`[data-evt="${editing ? editing.id : 'n' + (seq - 1)}"]`, viewEl);
    el && enter(el, 0, { opacity: 0, scale: 0.6, translate: '0 0' });
  });
  form.end.addEventListener('input', () => form.end.setCustomValidity(''));

  function openDetails(id) {
    const e = events.find(x => x.id === id); if (!e) return;
    const c = cal(e.cal), d = parse(e.date);
    sheet.innerHTML = `
      <div class="p-6 pb-0 flex items-start justify-between gap-3">
        <span class="relative w-16 h-16 grid place-items-center flex-none" aria-hidden="true"><svg viewBox="0 0 48 48" class="absolute inset-0 w-full h-full"><path d="${shapePath('flower8')}" fill="${TONE[c.tone].fill}"/></svg><span class="ms filled relative" style="color:${TONE[c.tone].ink}">event</span></span>
        <button class="ibtn v-standard sl spring" data-close aria-label="Close details" data-tip="Close"><span class="ms" aria-hidden="true">close</span></button>
      </div>
      <div class="p-6 flex flex-col gap-5">
        <div><h2 class="display text-[36px]" id="sheetTitle">${esc(e.title)}</h2>
          <span class="inline-flex items-center h-7 px-3 mt-3 rounded-full text-sm font-semibold" style="background:${TONE[c.tone].fill};color:${TONE[c.tone].ink}">${c.name}</span></div>
        <ul class="xlist">
          <li class="flex items-center gap-3 px-4 py-3 bg-surface-container"><span class="ms text-on-surface-variant" aria-hidden="true">calendar_today</span>${fmtLong(d)}</li>
          <li class="flex items-center gap-3 px-4 py-3 bg-surface-container"><span class="ms text-on-surface-variant" aria-hidden="true">schedule</span>${timeLabel(e)}</li>
          <li class="flex items-center gap-3 px-4 py-3 bg-surface-container"><span class="ms text-on-surface-variant" aria-hidden="true">notifications</span>10 minutes before</li>
        </ul>
        ${e.note ? `<p class="text-on-surface-variant">${esc(e.note)}</p>` : ''}
        <div class="flex gap-2 mt-2">
          <button class="btn btn-md v-filled sl spring flex-1" id="editEvt"><span class="ms" aria-hidden="true">edit</span>Edit</button>
          <button class="btn btn-md v-tonal sl spring" id="delEvt"><span class="ms" aria-hidden="true">delete</span>Delete</button>
        </div>
      </div>`;
    openModal(sheet, { initial: $('#editEvt', sheet) });
    $('#editEvt', sheet).addEventListener('click', () => { closeModal(sheet); setTimeout(() => openCreate(e.date, e), 60); });
    $('#delEvt', sheet).addEventListener('click', () => {
      const backup = events.slice();
      events = events.filter(x => x.id !== id);
      closeModal(sheet); draw();
      snack(`“${e.title}” deleted`, 'Undo', () => { events = backup; draw(); });
    });
  }

  /* ═════════ events ═════════ */
  main.addEventListener('click', e => {
    const t = e.target;
    const evt = t.closest('[data-evt]'); if (evt) { openDetails(evt.dataset.evt); return; }
    if (t.closest('[data-create]')) { openCreate(selected); return; }
    const co = t.closest('[data-create-on]'); if (co) { openCreate(co.dataset.createOn); return; }
    const more = t.closest('[data-more]'); if (more) { select(more.dataset.more); view = 'week'; syncViewGroup(); draw(); return; }
    const day = t.closest('[data-day]'); if (day) { select(day.dataset.day, { focus: true, jump: view === 'week' ? false : true }); return; }
    const md = t.closest('[data-mday]'); if (md) { select(md.dataset.mday); $(`[data-mday="${md.dataset.mday}"]`, main)?.focus(); return; }
    const cell = t.closest('.mcell'); if (cell && !t.closest('button')) { selected = cell.dataset.date; openCreate(cell.dataset.date); return; }
    const wcol = t.closest('.wcol'); if (wcol && !t.closest('button')) {
      const y = e.clientY - wcol.getBoundingClientRect().top, h = Math.min(H1 - 1, H0 + Math.floor(y / HH));
      openCreate(wcol.dataset.date); form.start.value = `${String(h).padStart(2, '0')}:00`; form.end.value = `${String(h + 1).padStart(2, '0')}:00`; return;
    }
    const m = t.closest('[data-mini]'); if (m) { miniCursor = new Date(miniCursor.getFullYear(), miniCursor.getMonth() + +m.dataset.mini, 1); mini(); return; }
    const s = t.closest('[data-nav-step]'); if (s) step(+s.dataset.navStep);
  });
  $('#todayBtn', main).addEventListener('click', () => { cursor = new Date(today); select(TODAY); announce('Today'); });
  const syncViewGroup = () => $$('#viewGroup button', main).forEach(b => { b.setAttribute('aria-pressed', b.dataset.view === view); b.querySelector('.sel')?.remove(); if (b.dataset.view === view) b.insertAdjacentHTML('afterbegin', '<span class="ms sel" aria-hidden="true">check</span>'); });
  $('#viewGroup', main).addEventListener('select', e => { view = e.detail.dataset.view; if (view === 'week') cursor = parse(selected); draw(true); });
  $('#calList', main).addEventListener('change', e => { const c = e.target.dataset.cal; if (!c) return; e.target.checked ? enabled.add(c) : enabled.delete(c); draw(); announce(`${cal(c).name} calendar ${e.target.checked ? 'shown' : 'hidden'}`); });

  // keyboard: arrow navigation in month grid and mini month
  main.addEventListener('keydown', e => {
    const key = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const dn = e.target.closest('.dnum'), md = e.target.closest('.mday');
    if (!key && !(e.key === 'PageUp' || e.key === 'PageDown')) return;
    if (!dn && !md) return;
    e.preventDefault();
    const cur = parse((dn || md).dataset.day || md.dataset.mday);
    const next = e.key === 'PageUp' ? new Date(cur.getFullYear(), cur.getMonth() - 1, cur.getDate()) : e.key === 'PageDown' ? new Date(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()) : addDays(cur, key);
    const k = ymd(next);
    if (dn) { select(k); $(`.dnum[data-day="${k}"]`, viewEl)?.focus(); }
    else { select(k); $(`[data-mday="${k}"]`, main)?.focus(); }
    announce(fmtLong(next));
  });

  // keep the now-line fresh in week view
  const t = setInterval(() => { if (view === 'week' && !$('.dialog.open, .sheet.open', main)) { const st = $('.week', viewEl)?.scrollTop; weekView(); const w = $('.week', viewEl); if (w && st != null) w.scrollTop = st; } }, 60000);
  ctx.cleanup(() => clearInterval(t));

  draw();
  if (ctx.query.get('new')) setTimeout(() => openCreate(TODAY), 50);
}
