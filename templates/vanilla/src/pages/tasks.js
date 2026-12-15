import './tasks.css';
import { shapePath, wavyLinear } from 'expressivetail';
import { $, $$, TONE, avatar, esc, enter, snack, hydrate, announce, bindMenu, closeMenus, openModal, closeModal, pageHeader, cssVar } from '../lib/ui.js';
import * as D from '../data/tasks.js';

export const title = 'Tasks';

const person = n => D.people.find(p => p.name === n) || { name: n, shape: 'cookie6', tone: 'secondary' };
const colOf = id => D.columns.find(c => c.id === id);
const progress = c => (c.checklist.length ? c.checklist.filter(i => i.done).length / c.checklist.length : 0);

/** Static wavy progress line (cheap: no animation loop per card). */
function wavySvg(p, label) {
  const W = 200, mid = 6, a = 2.4, lam = 16, end = 2 + (W - 4) * p;
  let d = '';
  for (let x = 2; x <= end; x += 2) d += (d ? 'L' : 'M') + x + ' ' + (mid + a * Math.min(1, (end - 2) / 30) * Math.sin((x / lam) * Math.PI * 2)).toFixed(2);
  const ts = Math.min(W - 2, end + 7);
  return `<svg viewBox="0 0 ${W} 12" preserveAspectRatio="none" class="w-full h-3 block" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}">
    ${p > 0 ? `<path d="${d}" fill="none" stroke="var(--md-primary)" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
    ${ts < W - 2 ? `<path d="M${ts} ${mid}L${W - 2} ${mid}" stroke="var(--md-secondary-container)" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
  </svg>`;
}

export default function render(main, ctx) {
  let cards = D.cards.map(c => ({ ...c, tags: [...c.tags], who: [...c.who], checklist: c.checklist.map(i => ({ ...i })) }));
  const whoFilter = new Set(), prioFilter = new Set();
  let search = '', seq = 100, menuCard = null, sheetCard = null, sheetWave = null;

  main.innerHTML = `
  <div class="grid gap-4">
    ${pageHeader({
      title: 'Tasks', sub: 'Holiday sprint · Dec 9 – Dec 22',
      actions: `
        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto"><label class="search h-12 flex-1 sm:flex-none sm:w-64 min-w-0"><span class="ms text-on-surface-variant" aria-hidden="true">search</span><input id="taskSearch" type="search" placeholder="Search cards" aria-label="Search cards" /></label>
        <button class="btn btn-md v-filled sl spring" id="newCard"><span class="ms" aria-hidden="true">add</span>New card</button></div>`,
    })}
    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
      <span class="label-caps mr-1">People</span>
      ${D.people.map(p => `<button class="chip sl spring pl-1.5!" data-toggle data-who="${esc(p.name)}" aria-pressed="false"><span class="ms chk" aria-hidden="true">check</span>${avatar(p.name, p.shape, p.tone, 'w-6 h-6 mr-1.5')}${p.name.split(' ')[0]}</button>`).join('')}
      <span class="label-caps ml-3 mr-1">Priority</span>
      ${Object.entries(D.priorities).map(([k, v]) => `<button class="chip sl spring" data-toggle data-prio="${k}" aria-pressed="false"><span class="ms chk" aria-hidden="true">check</span>${v.label}</button>`).join('')}
      <button class="btn btn-xs v-text sl spring ml-1 hidden" id="clearFilters">Clear</button>
    </div>
    <p id="kbdHelp" class="sr-only">Press Enter to open the card. Use Alt with the arrow keys to move it: up and down within the column, left and right between columns.</p>
    <div class="board" id="board"></div>
  </div>

  <div class="menu" id="cardMenu" aria-label="Card actions">
    <div class="px-3 pt-1 pb-1 label-caps" role="presentation">Move to</div>
    ${D.columns.map(c => `<button class="sl" data-move="${c.id}"><span class="ms" aria-hidden="true">${c.icon}</span>${c.name}</button>`).join('')}
    <hr role="separator" />
    <button class="sl" data-act="up"><span class="ms" aria-hidden="true">arrow_upward</span>Move up</button>
    <button class="sl" data-act="down"><span class="ms" aria-hidden="true">arrow_downward</span>Move down</button>
    <button class="sl" data-act="open"><span class="ms" aria-hidden="true">open_in_full</span>Open details</button>
    <button class="sl" data-act="delete"><span class="ms" aria-hidden="true">delete</span>Delete</button>
  </div>

  <aside class="sheet" id="cardSheet" role="dialog" aria-modal="true" aria-labelledby="cardSheetTitle" inert></aside>`;
  hydrate(main, ctx);

  const board = $('#board', main), menu = $('#cardMenu', main), sheet = $('#cardSheet', main);
  ctx.cleanup(() => { menu.remove(); sheetWave && sheetWave.destroy(); });

  const matches = c => (!whoFilter.size || c.who.some(w => whoFilter.has(w))) && (!prioFilter.size || prioFilter.has(c.priority))
    && (!search || (c.title + ' ' + c.tags.join(' ') + ' ' + c.desc).toLowerCase().includes(search));
  const colCards = col => cards.filter(c => c.col === col && matches(c));

  /* ═════════ render ═════════ */
  const cardHtml = c => {
    const pr = D.priorities[c.priority], p = progress(c), done = c.checklist.filter(i => i.done).length;
    return `
    <li class="kcard spring ${c.col === 'done' ? 'is-done' : ''}" data-id="${c.id}">
      <div class="flex items-start gap-2">
        <div class="flex flex-wrap gap-1 flex-1 min-w-0">${c.tags.map(t => `<span class="ktag">${esc(t)}</span>`).join('')}</div>
        <span class="kprio" style="background:${TONE[pr.tone].fill};color:${TONE[pr.tone].ink}" data-tip="${pr.label} priority" aria-label="${pr.label} priority" role="img"><span class="ms text-[18px]" aria-hidden="true">${pr.icon}</span></span>
        <button class="ibtn narrow v-standard sl spring kmenu -mr-1 -mt-1" aria-label="Actions for ${esc(c.title)}" data-tip="Actions"><span class="ms" aria-hidden="true">more_vert</span></button>
      </div>
      <button class="kopen headline text-[17px] leading-snug text-left mt-2" aria-describedby="kbdHelp">${c.col === 'done' ? '<span class="ms filled text-primary text-[18px] align-[-3px] mr-1" aria-hidden="true">check_circle</span>' : ''}${esc(c.title)}</button>
      ${c.checklist.length ? `<div class="mt-3"><div class="flex justify-between text-xs text-on-surface-variant mb-1"><span>Checklist</span><span class="tabular-nums">${done}/${c.checklist.length}</span></div>${wavySvg(p, `Checklist ${done} of ${c.checklist.length} done`)}</div>` : ''}
      <div class="flex items-center gap-2 mt-3">
        <div class="flex -space-x-1" aria-label="Assigned to ${c.who.map(esc).join(', ')}" role="img">${c.who.map(n => { const ps = person(n); return `<span class="kav">${avatar(n, ps.shape, ps.tone, 'w-8 h-8')}</span>`; }).join('')}</div>
        <span class="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant"><span class="ms text-[16px]" aria-hidden="true">event</span><span class="sr-only">Due</span>${c.due}</span>
        ${c.comments ? `<span class="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant"><span class="ms text-[16px]" aria-hidden="true">chat_bubble</span>${c.comments}<span class="sr-only"> comments</span></span>` : ''}
      </div>
    </li>`;
  };
  function renderBoard(focusId = null, flashId = null) {
    board.innerHTML = D.columns.map(col => {
      const list = colCards(col.id), total = cards.filter(c => c.col === col.id).length;
      return `
      <section class="kcol" data-col="${col.id}" aria-labelledby="col-${col.id}">
        <header class="flex items-center gap-3 px-2 pt-1 pb-3">
          <span class="relative w-9 h-9 grid place-items-center flex-none" aria-hidden="true"><svg viewBox="0 0 48 48" class="absolute inset-0 w-full h-full"><path d="${shapePath(col.shape)}" fill="${TONE[col.tone].fill}"/></svg><span class="ms relative text-[18px]" style="color:${TONE[col.tone].ink}">${col.icon}</span></span>
          <h2 class="headline text-lg flex-1 min-w-0 truncate" id="col-${col.id}">${col.name}</h2>
          <span class="min-w-7 h-7 px-2 rounded-full grid place-items-center text-sm font-bold" style="background:${TONE[col.tone].fill};color:${TONE[col.tone].ink}" aria-label="${total} cards">${list.length !== total ? `${list.length}/` : ''}${total}</span>
          <button class="ibtn v-standard sl spring" data-add="${col.id}" aria-label="Add card to ${col.name}" data-tip="Add card"><span class="ms" aria-hidden="true">add</span></button>
        </header>
        <ol class="klist" data-col="${col.id}" aria-label="${col.name} cards">${list.map(cardHtml).join('')}</ol>
        <div class="kadd" data-addwrap="${col.id}">
          <button class="kadd-btn sl spring" data-add="${col.id}"><span class="ms" aria-hidden="true">add</span>Add card</button>
        </div>
      </section>`;
    }).join('');
    $$('.kmenu', board).forEach(b => {
      const id = b.closest('.kcard').dataset.id;
      bindMenu(b, menu, { placement: 'bottom-end', onOpen: () => { menuCard = id; const c = cards.find(x => x.id === id); $$('[data-move]', menu).forEach(m => (m.disabled = m.dataset.move === c.col)); } });
    });
    const n = cards.filter(matches).length;
    $('#clearFilters', main).classList.toggle('hidden', !(whoFilter.size || prioFilter.size || search));
    if (focusId) $(`.kcard[data-id="${focusId}"] .kopen`, board)?.focus({ preventScroll: false });
    if (flashId) { const el = $(`.kcard[data-id="${flashId}"]`, board); el && enter(el, 0, { opacity: 0.4, scale: 0.85, translate: '0 0' }); }
    return n;
  }

  /* ═════════ moving ═════════ */
  function moveCard(id, col, beforeId = null) {
    const i = cards.findIndex(c => c.id === id); if (i < 0) return;
    const [card] = cards.splice(i, 1);
    card.col = col;
    let at = beforeId ? cards.findIndex(c => c.id === beforeId) : -1;
    if (at < 0) { // append after the last card of that column
      let last = -1; cards.forEach((c, k) => { if (c.col === col) last = k; });
      at = last < 0 ? cards.length : last + 1;
    }
    cards.splice(at, 0, card);
  }
  function keyMove(id, dir) {
    const c = cards.find(x => x.id === id), list = colCards(c.col), i = list.findIndex(x => x.id === id);
    const ci = D.columns.findIndex(x => x.id === c.col);
    if (dir === 'up' && i > 0) moveCard(id, c.col, list[i - 1].id);
    else if (dir === 'down' && i < list.length - 1) moveCard(id, c.col, list[i + 2]?.id || null);
    else if (dir === 'left' && ci > 0) moveCard(id, D.columns[ci - 1].id, colCards(D.columns[ci - 1].id)[0]?.id || null);
    else if (dir === 'right' && ci < D.columns.length - 1) moveCard(id, D.columns[ci + 1].id, colCards(D.columns[ci + 1].id)[0]?.id || null);
    else { announce(`Can't move ${dir}`); return; }
    renderBoard(id, id);
    const nc = cards.find(x => x.id === id), nl = colCards(nc.col);
    announce(`${c.title} moved to ${colOf(nc.col).name}, position ${nl.findIndex(x => x.id === id) + 1} of ${nl.length}`);
  }

  /* ═════════ drag & drop (pointer events) ═════════ */
  let drag = null, suppressClick = false;
  board.addEventListener('pointerdown', e => {
    const card = e.target.closest('.kcard');
    if (!card || e.button !== 0 || e.target.closest('.kmenu, input, textarea')) return;
    const start = { x: e.clientX, y: e.clientY, id: card.dataset.id, card, pointerId: e.pointerId, touch: e.pointerType === 'touch', t: performance.now() };
    let pending = start;
    const holdTimer = start.touch ? setTimeout(() => { if (pending) beginDrag(pending, e.clientX, e.clientY); }, 280) : null;
    const move = ev => {
      if (pending) {
        const dist = Math.hypot(ev.clientX - start.x, ev.clientY - start.y);
        if (start.touch) { if (dist > 8 && !drag) { clearTimeout(holdTimer); end(); } return; }
        if (dist > 6) beginDrag(pending, ev.clientX, ev.clientY);
        return;
      }
      if (drag) { ev.preventDefault(); dragMove(ev.clientX, ev.clientY); }
    };
    const up = ev => { clearTimeout(holdTimer); if (drag) dragEnd(ev.type === 'pointercancel'); end(); };
    const end = () => { pending = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    function beginDrag(p, x, y) { pending = null; startDrag(p, x, y); }
    addEventListener('pointermove', move, { passive: false });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });
  function startDrag(p, x, y) {
    closeMenus();
    const r = p.card.getBoundingClientRect();
    const ghost = p.card.cloneNode(true);
    ghost.classList.add('kghost'); ghost.removeAttribute('data-id');
    Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px' });
    document.body.appendChild(ghost);
    ghost.animate([{ rotate: '0deg', scale: 1 }, { rotate: '2.5deg', scale: 1.04 }], { duration: 380, easing: cssVar('--sp'), fill: 'forwards' });
    const ph = document.createElement('li');
    ph.className = 'kph'; ph.style.height = r.height + 'px'; ph.setAttribute('aria-hidden', 'true');
    p.card.after(ph); p.card.style.display = 'none';
    document.body.classList.add('k-dragging');
    drag = { ...p, ghost, ph, dx: x - r.left, dy: y - r.top };
    dragMove(x, y);
  }
  function dragMove(x, y) {
    const { ghost, ph, dx, dy } = drag;
    ghost.style.left = x - dx + 'px'; ghost.style.top = y - dy + 'px';
    const el = document.elementFromPoint(x, y);
    const colEl = el && el.closest('.kcol');
    if (colEl) {
      const list = $('.klist', colEl);
      const others = $$('.kcard', list).filter(c => c.style.display !== 'none');
      const before = others.find(c => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
      if (before) { if (ph.nextElementSibling !== before) list.insertBefore(ph, before); }
      else if (ph.parentElement !== list || ph.nextElementSibling) list.appendChild(ph);
      $$('.kcol', board).forEach(c => c.classList.toggle('drop-target', c === colEl));
    }
    // auto-scroll the board near its edges
    const br = board.getBoundingClientRect();
    if (x > br.right - 60) board.scrollLeft += 14; else if (x < br.left + 60) board.scrollLeft -= 14;
  }
  function dragEnd(cancel) {
    const { ghost, ph, id, card } = drag;
    document.body.classList.remove('k-dragging');
    $$('.kcol', board).forEach(c => c.classList.remove('drop-target'));
    suppressClick = true; setTimeout(() => (suppressClick = false), 50);
    const finish = () => {
      ghost.remove();
      if (!cancel) {
        const list = ph.parentElement, col = list.dataset.col;
        let next = ph.nextElementSibling; while (next && !next.classList.contains('kcard')) next = next.nextElementSibling;
        const from = cards.find(c => c.id === id).col;
        moveCard(id, col, next ? next.dataset.id : null);
        renderBoard(null, id);
        announce(`${cards.find(c => c.id === id).title} moved to ${colOf(col).name}`);
        if (from !== col && col === 'done') snack('Nice! Card completed 🎉');
      } else { ph.remove(); card.style.display = ''; }
      drag = null;
    };
    const target = (cancel ? card : ph).getBoundingClientRect();
    if (cancel) card.style.display = '';
    const a = ghost.animate([{ left: ghost.style.left, top: ghost.style.top, rotate: '2.5deg', scale: 1.04 }, { left: target.left + 'px', top: target.top + 'px', rotate: '0deg', scale: 1 }],
      { duration: 360, easing: cssVar('--sp'), fill: 'forwards' });
    if (cancel) card.style.display = 'none';
    a.finished.then(finish, finish);
  }

  /* ═════════ add card inline ═════════ */
  function openAdd(col) {
    const wrap = $(`[data-addwrap="${col}"]`, board);
    wrap.innerHTML = `
      <form class="kaddform">
        <label class="sr-only" for="add-${col}">New card title</label>
        <textarea id="add-${col}" rows="2" placeholder="What needs doing?" class="w-full bg-transparent outline-none resize-none text-[15px] placeholder:text-on-surface-variant"></textarea>
        <div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-xs v-text sl spring" data-cancel-add>Cancel</button><button class="btn btn-xs v-filled sl spring">Add</button></div>
      </form>`;
    const f = $('form', wrap), ta = $('textarea', wrap);
    enter(f, 0, { opacity: 0, scale: 0.9, translate: '0 -6px' });
    ta.focus();
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } if (e.key === 'Escape') { e.stopPropagation(); renderBoard(); $(`.kadd-btn[data-add="${col}"]`, board)?.focus(); } });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = ta.value.trim(); if (!v) { ta.focus(); return; }
      const id = 'n' + seq++;
      cards.push({ id, col, title: v, desc: '', tags: ['Inbox'], priority: 'med', due: 'Dec 22', who: ['Mira Okafor'], checklist: [], comments: 0 });
      renderBoard(null, id); openAdd(col);
      announce(`Card “${v}” added to ${colOf(col).name}`);
    });
    $('[data-cancel-add]', wrap).addEventListener('click', () => { renderBoard(); $(`.kadd-btn[data-add="${col}"]`, board)?.focus(); });
  }

  /* ═════════ detail sheet ═════════ */
  function openSheet(id) {
    const c = cards.find(x => x.id === id); if (!c) return;
    sheetCard = id;
    const pr = D.priorities[c.priority];
    sheetWave && sheetWave.destroy(); sheetWave = null;
    sheet.innerHTML = `
      <div class="p-6 pb-2 flex items-center justify-between gap-3">
        <span class="inline-flex items-center gap-2 h-8 px-3 rounded-full text-sm font-semibold" style="background:${TONE[colOf(c.col).tone].fill};color:${TONE[colOf(c.col).tone].ink}"><span class="ms text-[18px]" aria-hidden="true">${colOf(c.col).icon}</span>${colOf(c.col).name}</span>
        <button class="ibtn v-standard sl spring" data-close aria-label="Close card" data-tip="Close"><span class="ms" aria-hidden="true">close</span></button>
      </div>
      <div class="px-6 pb-6 flex flex-col gap-6">
        <h2 class="display text-[32px] leading-tight" id="cardSheetTitle">${esc(c.title)}</h2>
        <div class="cgroup sm" data-single role="group" aria-label="Status" id="sheetStatus">${D.columns.map(col => `<button class="sl spring" aria-pressed="${col.id === c.col}" data-col="${col.id}">${col.id === c.col ? '<span class="ms sel" aria-hidden="true">check</span>' : ''}${col.name}</button>`).join('')}</div>
        <dl class="grid grid-cols-2 gap-3">
          <div class="rounded-md bg-surface-container px-4 py-3"><dt class="text-xs text-on-surface-variant">Priority</dt><dd class="font-semibold flex items-center gap-1 mt-0.5"><span class="ms text-[18px]" style="color:${TONE[pr.tone].strong}" aria-hidden="true">${pr.icon}</span>${pr.label}</dd></div>
          <div class="rounded-md bg-surface-container px-4 py-3"><dt class="text-xs text-on-surface-variant">Due</dt><dd class="font-semibold mt-0.5">${c.due}</dd></div>
        </dl>
        <section><h3 class="label-caps mb-2">Description</h3><p class="text-on-surface-variant leading-relaxed">${c.desc ? esc(c.desc) : 'No description yet.'}</p></section>
        <section>
          <div class="flex items-center justify-between mb-2"><h3 class="label-caps">Checklist</h3><span class="text-sm font-semibold tabular-nums" id="sheetPct"></span></div>
          ${c.checklist.length ? `<svg class="w-full h-4 block mb-2" id="sheetWave" role="progressbar" aria-label="Checklist progress" aria-valuemin="0" aria-valuemax="100"></svg>
          <ul class="xlist">${c.checklist.map((it, i) => `
            <li><label class="flex items-center gap-2 pr-4 py-1 bg-surface-container cursor-pointer"><span class="cb"><input type="checkbox" data-item="${i}" ${it.done ? 'checked' : ''} /><span class="box"><span class="ms" aria-hidden="true">check</span></span></span><span class="flex-1 ${it.done ? 'line-through text-on-surface-variant' : ''}">${esc(it.t)}</span></label></li>`).join('')}</ul>`
          : '<p class="text-on-surface-variant">No checklist items.</p>'}
        </section>
        <section><h3 class="label-caps mb-2">Assignees</h3><ul class="flex flex-col gap-2">${c.who.map(n => { const ps = person(n); return `<li class="flex items-center gap-3">${avatar(n, ps.shape, ps.tone, 'w-10 h-10')}<span class="font-medium">${esc(n)}</span></li>`; }).join('')}</ul></section>
        <section><h3 class="label-caps mb-2">Tags</h3><div class="flex flex-wrap gap-1.5">${c.tags.map(t => `<span class="ktag">${esc(t)}</span>`).join('')}</div></section>
        <form class="search h-12 bg-surface-container-high!" id="commentForm"><span class="ms text-on-surface-variant" aria-hidden="true">chat_bubble</span><input placeholder="Write a comment (${c.comments} so far)" aria-label="Write a comment" /><button class="ibtn v-filled sl spring" aria-label="Post comment"><span class="ms" aria-hidden="true">arrow_upward</span></button></form>
        <button class="btn btn-sm v-outlined sl spring self-start text-error!" id="sheetDelete"><span class="ms" aria-hidden="true">delete</span>Delete card</button>
      </div>`;
    openModal(sheet, { initial: $('[data-close]', sheet), onClose: () => { sheetWave && sheetWave.destroy(); sheetWave = null; const el = $(`.kcard[data-id="${sheetCard}"] .kopen`, board); el && el.focus(); } });
    const pct = () => { const p = progress(c); $('#sheetPct', sheet).textContent = c.checklist.length ? `${Math.round(p * 100)}%` : ''; const w = $('#sheetWave', sheet); if (w) w.setAttribute('aria-valuenow', Math.round(p * 100)); return p; };
    if (c.checklist.length) { sheetWave = wavyLinear($('#sheetWave', sheet), { value: 0 }); setTimeout(() => sheetWave && sheetWave.set(pct()), 200); } else pct();
    sheet.onchange = onSheetChange; // property, so reopening never stacks handlers
    function onSheetChange(e) {
      const i = e.target.dataset.item; if (i === undefined) return;
      c.checklist[+i].done = e.target.checked;
      e.target.closest('label').querySelector('span.flex-1').classList.toggle('line-through', e.target.checked);
      e.target.closest('label').querySelector('span.flex-1').classList.toggle('text-on-surface-variant', e.target.checked);
      sheetWave && sheetWave.set(pct());
      renderBoard();
      if (c.checklist.every(x => x.done)) snack('Checklist complete ✨');
    }
    $('#sheetStatus', sheet).addEventListener('select', e => {
      const col = e.detail.dataset.col; moveCard(c.id, col, null); renderBoard(null, c.id);
      announce(`Moved to ${colOf(col).name}`);
      const pill = sheet.querySelector('.p-6 > span'); pill.innerHTML = `<span class="ms text-[18px]" aria-hidden="true">${colOf(col).icon}</span>${colOf(col).name}`;
      pill.style.background = TONE[colOf(col).tone].fill; pill.style.color = TONE[colOf(col).tone].ink;
    });
    $('#commentForm', sheet).addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'); if (!i.value.trim()) return; c.comments++; i.value = ''; i.placeholder = `Write a comment (${c.comments} so far)`; renderBoard(); snack('Comment posted'); });
    $('#sheetDelete', sheet).addEventListener('click', () => { closeModal(sheet); deleteCard(c.id); });
  }
  function deleteCard(id) {
    const backup = cards.map(c => c);
    const c = cards.find(x => x.id === id);
    cards = cards.filter(x => x.id !== id);
    renderBoard();
    snack(`“${c.title}” deleted`, 'Undo', () => { cards = backup; renderBoard(null, id); });
  }

  /* ═════════ events ═════════ */
  board.addEventListener('click', e => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
    const add = e.target.closest('[data-add]'); if (add) { openAdd(add.dataset.add); return; }
    const card = e.target.closest('.kcard');
    if (card && !e.target.closest('.kmenu')) openSheet(card.dataset.id);
  }, true);
  board.addEventListener('keydown', e => {
    const open = e.target.closest('.kopen'); if (!open || !e.altKey) return;
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (!dir) return;
    e.preventDefault();
    keyMove(open.closest('.kcard').dataset.id, dir);
  });
  menu.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || !menuCard) return;
    const id = menuCard;
    setTimeout(() => {
      if (b.dataset.move) {
        const c = cards.find(x => x.id === id);
        moveCard(id, b.dataset.move, null); renderBoard(id, id);
        announce(`${c.title} moved to ${colOf(b.dataset.move).name}`);
        if (b.dataset.move === 'done') snack('Nice! Card completed 🎉');
      } else if (b.dataset.act === 'up' || b.dataset.act === 'down') keyMove(id, b.dataset.act);
      else if (b.dataset.act === 'open') openSheet(id);
      else if (b.dataset.act === 'delete') deleteCard(id);
    }, 120); // after the menu has closed and restored focus
  });
  main.addEventListener('toggle', e => {
    const t = e.target;
    if (t.dataset.who) t.getAttribute('aria-pressed') === 'true' ? whoFilter.add(t.dataset.who) : whoFilter.delete(t.dataset.who);
    else if (t.dataset.prio) t.getAttribute('aria-pressed') === 'true' ? prioFilter.add(t.dataset.prio) : prioFilter.delete(t.dataset.prio);
    else return;
    announce(`${renderBoard()} cards shown`);
  });
  $('#taskSearch', main).addEventListener('input', e => { search = e.target.value.trim().toLowerCase(); renderBoard(); });
  $('#clearFilters', main).addEventListener('click', () => {
    whoFilter.clear(); prioFilter.clear(); search = ''; $('#taskSearch', main).value = '';
    $$('[data-who], [data-prio]', main).forEach(c => c.setAttribute('aria-pressed', 'false'));
    renderBoard(); announce('Filters cleared');
  });
  $('#newCard', main).addEventListener('click', () => { openAdd('todo'); $('[data-addwrap="todo"]', board).scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  ctx.cleanup(() => { if (drag) { drag.ghost.remove(); document.body.classList.remove('k-dragging'); } });

  renderBoard();
  $$('.kcard', board).forEach((c, i) => enter(c, i));
}
