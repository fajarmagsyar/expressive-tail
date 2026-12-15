import './messages.css';
import { $, $$, TONE, avatar, esc, enter, snack, hydrate, announce, sw } from '../lib/ui.js';
import * as D from '../data/messages.js';

export const title = 'Messages';

const art = (a, cls = 'w-full h-full') => `
  <svg viewBox="0 0 1 1" class="${cls}" aria-hidden="true"><g clip-path="url(#clip-${a.shape})">
    <rect width="1" height="1" fill="${TONE[a.a].fill}"/><circle cx=".7" cy=".32" r=".28" fill="${TONE[a.b].strong}"/>
    <rect y=".62" width="1" height=".4" fill="${TONE[a.a].strong}"/></g></svg>`;

export default function render(main, ctx) {
  const convs = D.conversations.map(c => ({ ...c, messages: c.messages.map(m => ({ ...m })) }));
  let active = convs[0].id, filter = 'all', search = '';
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  ctx.cleanup(() => timers.forEach(clearTimeout));
  document.body.classList.add('page-chat');
  ctx.cleanup(() => document.body.classList.remove('page-chat'));

  main.innerHTML = `
  <div class="msg-app" data-view="list">
    <!-- conversation list -->
    <section class="msg-list card bg-surface-container-low flex flex-col min-h-0 overflow-hidden" aria-label="Conversations">
      <div class="p-5 pb-3 flex-none">
        <div class="flex items-center justify-between gap-2">
          <h1 class="display text-[40px]" tabindex="-1" data-page-title>Messages</h1>
          <button class="ibtn md v-tonal sl spring" aria-label="New message" data-tip="New message" data-snack="New conversation started"><span class="ms" aria-hidden="true">edit_square</span></button>
        </div>
        <label class="search h-12 mt-4 bg-surface-container-high!">
          <span class="ms text-on-surface-variant" aria-hidden="true">search</span>
          <input id="convSearch" type="search" placeholder="Search conversations" aria-label="Search conversations" />
        </label>
        <div class="tabs pill mt-3" role="tablist" aria-label="Filter conversations" id="convTabs">
          <button class="tab" role="tab" aria-selected="true" tabindex="0" data-f="all">All</button>
          <button class="tab" role="tab" aria-selected="false" tabindex="-1" data-f="unread">Unread</button>
          <button class="tab" role="tab" aria-selected="false" tabindex="-1" data-f="groups">Groups</button>
        </div>
      </div>
      <ul class="conv-ul flex-1 min-h-0 overflow-y-auto px-3 pb-3 flex flex-col gap-[3px]" id="convList" role="list"></ul>
    </section>

    <!-- thread -->
    <section class="msg-thread card bg-surface-container-low flex flex-col min-h-0 overflow-hidden" aria-label="Conversation" id="thread"></section>

    <!-- contact info -->
    <aside class="msg-info card bg-surface-container-low min-h-0 overflow-y-auto" aria-label="Contact details" id="info"></aside>
  </div>`;
  hydrate(main, ctx);

  const app = $('.msg-app', main), list = $('#convList', main), thread = $('#thread', main), info = $('#info', main);
  const conv = () => convs.find(c => c.id === active);
  const lastOf = c => c.messages[c.messages.length - 1];
  const preview = c => { const m = lastOf(c); const who = m.from === 'me' ? 'You: ' : c.group ? m.from + ': ' : ''; return who + (m.type === 'image' ? '📷 Photo' : m.text); };

  /* ── list ── */
  function renderList() {
    const items = convs.filter(c => (filter === 'all' || (filter === 'unread' && c.unread) || (filter === 'groups' && c.group))
      && (!search || (c.name + ' ' + preview(c)).toLowerCase().includes(search)));
    list.innerHTML = items.length ? items.map(c => `
      <li>
        <button class="conv sl spring w-full flex items-center gap-3 p-3 text-left" data-id="${c.id}" ${c.id === active ? 'aria-current="true"' : ''}
          aria-label="${esc(c.name)}${c.unread ? `, ${c.unread} unread` : ''}${c.online ? ', online' : ''}. ${esc(preview(c))}">
          <span class="relative flex-none">${avatar(c.name, c.shape, c.tone, 'w-12 h-12')}
            ${c.online ? '<span class="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full bg-primary ring-[3px] ring-surface-container-low" aria-hidden="true"></span>' : ''}</span>
          <span class="flex-1 min-w-0" aria-hidden="true">
            <span class="flex items-baseline justify-between gap-2"><span class="font-semibold truncate ${c.unread ? 'text-on-surface' : ''}">${esc(c.name)}</span><span class="text-xs text-on-surface-variant flex-none">${lastOf(c).time}</span></span>
            <span class="flex items-center justify-between gap-2 mt-0.5"><span class="text-sm truncate ${c.unread ? 'font-semibold text-on-surface' : 'text-on-surface-variant'}">${esc(preview(c))}</span>
            ${c.unread ? `<span class="min-w-6 h-6 px-1.5 rounded-full bg-primary text-on-primary text-xs font-bold grid place-items-center flex-none">${c.unread}</span>` : ''}</span>
          </span>
        </button>
      </li>`).join('') : `<li class="p-8 text-center text-on-surface-variant">No conversations found</li>`;
  }

  /* ── thread ── */
  const bubbleRows = c => {
    let html = '', day = null;
    c.messages.forEach((m, i) => {
      if (m.day !== day) { day = m.day; html += `<li class="day-sep" role="separator" aria-label="${m.day}"><span>${m.day}</span></li>`; }
      const prev = c.messages[i - 1], next = c.messages[i + 1];
      const same = o => o && o.from === m.from && o.day === m.day;
      const pos = same(prev) && same(next) ? 'mid' : same(next) ? 'first' : same(prev) ? 'last' : '';
      html += messageRow(c, m, pos, !same(next));
    });
    return html;
  };
  const messageRow = (c, m, pos, tail) => {
    const me = m.from === 'me';
    const sender = me ? 'You' : c.group ? m.from : c.name;
    const body = m.type === 'image'
      ? `<div class="msg-img ${me ? 'ml-auto' : ''}" role="img" aria-label="Image: ${esc(m.text)}">${art(m.art, 'w-48 h-48 sm:w-56 sm:h-56 hover-twist')}<span class="block text-xs text-on-surface-variant mt-1 ${me ? 'text-right' : ''}">${esc(m.text)}</span></div>`
      : `<div class="bubble ${me ? 'me' : 'them'}" ${pos ? `data-pos="${pos}"` : ''}>${esc(m.text).replace(/\n/g, '<br>')}</div>`;
    const showAvatar = !me && tail;
    return `
      <li class="msg-row flex items-end gap-2 ${me ? 'justify-end' : ''} ${tail ? 'mb-2' : ''}">
        ${!me ? `<span class="w-8 flex-none" aria-hidden="true">${showAvatar ? avatar(c.group ? m.from : c.name, c.group ? 'cookie6' : c.shape, c.group ? 'secondary' : c.tone, 'w-8 h-8') : ''}</span>` : ''}
        <div class="min-w-0 max-w-full flex flex-col ${me ? 'items-end' : 'items-start'}">
          ${c.group && !me && (pos === 'first' || pos === '') ? `<span class="text-xs font-semibold text-on-surface-variant ml-3 mb-1">${esc(m.from)}</span>` : ''}
          <span class="sr-only">${esc(sender)} at ${m.time}:</span>
          ${body}
          ${m.reactions ? `<span class="reacts ${me ? 'mr-2' : 'ml-2'}" aria-label="Reactions: ${m.reactions.join(' ')}">${m.reactions.map(r => `<span>${r}</span>`).join('')}</span>` : ''}
          ${tail ? `<span class="text-[11px] text-on-surface-variant mt-1 mx-2 flex items-center gap-1">${m.time}${me ? `<span class="ms text-[14px] ${m.read ? 'text-primary filled' : ''}" aria-label="${m.read ? 'Read' : 'Sent'}">${m.read ? 'done_all' : 'check'}</span>` : ''}</span>` : ''}
        </div>
      </li>`;
  };

  function renderThread() {
    const c = conv();
    thread.innerHTML = `
      <header class="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-b border-outline-variant/60 flex-none">
        <button class="ibtn v-standard sl spring md:hidden" id="backBtn" aria-label="Back to conversations" data-tip="Back"><span class="ms" aria-hidden="true">arrow_back</span></button>
        <span class="relative flex-none">${avatar(c.name, c.shape, c.tone, 'w-11 h-11')}${c.online ? '<span class="absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full bg-primary ring-[3px] ring-surface-container-low" aria-hidden="true"></span>' : ''}</span>
        <div class="flex-1 min-w-0">
          <h2 class="headline text-lg truncate">${esc(c.name)}</h2>
          <div class="text-xs text-on-surface-variant truncate" id="presence">${c.group ? c.role : c.online ? 'Online' : 'Last seen recently'}</div>
        </div>
        <button class="ibtn v-standard sl spring" aria-label="Voice call" data-tip="Voice call" data-snack="Calling ${esc(c.name)}…"><span class="ms" aria-hidden="true">call</span></button>
        <button class="ibtn v-standard sl spring hidden sm:inline-grid" aria-label="Video call" data-tip="Video call" data-snack="Starting video with ${esc(c.name)}…"><span class="ms" aria-hidden="true">videocam</span></button>
        <button class="ibtn v-standard sl spring xl:hidden" id="infoBtn" aria-label="Contact details" data-tip="Details" aria-pressed="false"><span class="ms" aria-hidden="true">info</span></button>
      </header>
      <ol class="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-4 flex flex-col gap-[3px]" id="msgs" role="log" aria-live="polite" aria-relevant="additions" aria-label="Messages with ${esc(c.name)}">${bubbleRows(c)}</ol>
      <form class="composer flex items-end gap-2 p-3 sm:p-4 flex-none" id="composer">
        <button type="button" class="ibtn md v-standard sl spring flex-none" aria-label="Add attachment" data-tip="Attach" data-snack="Pick a file to attach"><span class="ms" aria-hidden="true">add_circle</span></button>
        <div class="flex-1 min-w-0 flex items-end gap-1 min-h-14 pl-5 pr-1.5 py-1.5 rounded-[28px] bg-surface-container-high focus-within:bg-surface-container-highest focus-within:shadow-[inset_0_0_0_2px_var(--md-primary)] transition">
          <textarea id="msgInput" rows="1" placeholder="Message" aria-label="Message ${esc(c.name)}" class="flex-1 min-w-0 bg-transparent outline-none resize-none py-2.5 text-base max-h-40 placeholder:text-on-surface-variant"></textarea>
          <button type="button" class="ibtn v-standard sl spring flex-none" aria-label="Insert emoji" data-tip="Emoji" id="emojiBtn"><span class="ms" aria-hidden="true">mood</span></button>
        </div>
        <button type="submit" class="send ibtn md v-filled sl spring flex-none" id="sendBtn" aria-label="Record voice message" data-tip="Voice message" data-mode="mic"><span class="ms" aria-hidden="true">mic</span></button>
      </form>`;
    hookThread();
    scrollBottom(false);
  }

  /* ── info ── */
  function renderInfo() {
    const c = conv();
    info.innerHTML = `
      <div class="p-6 flex flex-col items-center text-center">
        <button class="ibtn v-standard sl spring self-end xl:hidden" id="infoClose" aria-label="Close details" data-tip="Close"><span class="ms" aria-hidden="true">close</span></button>
        ${avatar(c.name, c.shape, c.tone, 'w-28 h-28')}
        <h2 class="headline text-2xl mt-4">${esc(c.name)}</h2>
        <p class="text-sm text-on-surface-variant mt-1">${esc(c.role)}${c.group ? '' : ` · ${esc(c.location)}`}</p>
        <div class="sgroup w-full mt-5">
          <button class="btn btn-sm v-tonal sl spring" data-snack="Calling ${esc(c.name)}…"><span class="ms" aria-hidden="true">call</span><span class="sr-only">Call</span></button>
          <button class="btn btn-sm v-tonal sl spring" data-snack="Starting video…"><span class="ms" aria-hidden="true">videocam</span><span class="sr-only">Video</span></button>
          <button class="btn btn-sm v-tonal sl spring" data-snack="Conversation pinned"><span class="ms" aria-hidden="true">push_pin</span><span class="sr-only">Pin</span></button>
        </div>
      </div>
      <div class="px-6 pb-6 flex flex-col gap-6">
        ${c.group ? '' : `<dl class="xlist text-sm">
          <div class="bg-surface-container px-4 py-3"><dt class="text-xs text-on-surface-variant">Email</dt><dd class="font-medium truncate">${esc(c.email)}</dd></div>
          <div class="bg-surface-container px-4 py-3"><dt class="text-xs text-on-surface-variant">Phone</dt><dd class="font-medium">${esc(c.phone)}</dd></div>
        </dl>`}
        <div>
          <h3 class="label-caps mb-3">Shared media</h3>
          <div class="grid grid-cols-3 gap-2">${D.sharedMedia.map((a, i) => `<button class="aspect-square rounded-md bg-surface-container grid place-items-center p-1.5 sl" aria-label="Shared image ${i + 1}" data-snack="Opening image ${i + 1}">${art(a, 'w-full h-full hover-twist')}</button>`).join('')}</div>
        </div>
        <div class="flex items-center justify-between gap-3">
          <div><div class="font-semibold">Notifications</div><div class="text-xs text-on-surface-variant">Mentions and direct messages</div></div>
          ${sw({ checked: true, label: 'Notifications for this conversation' })}
        </div>
        <button class="btn btn-sm v-outlined sl spring text-error!" data-snack="Conversation archived"><span class="ms" aria-hidden="true">archive</span>Archive conversation</button>
      </div>`;
    const close = $('#infoClose', info);
    close && close.addEventListener('click', () => toggleInfo(false));
  }
  function toggleInfo(open) {
    app.toggleAttribute('data-info', open);
    const b = $('#infoBtn', thread); if (b) b.setAttribute('aria-pressed', open);
    if (open) $('#infoClose', info)?.focus();
    else b?.focus();
  }

  /* ── composer + sending ── */
  const scrollBottom = (smooth = true) => { const m = $('#msgs', thread); if (m) m.scrollTo({ top: m.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); };
  function hookThread() {
    const input = $('#msgInput', thread), send = $('#sendBtn', thread), form = $('#composer', thread);
    const setMode = () => {
      const has = input.value.trim().length > 0, mode = has ? 'send' : 'mic';
      if (send.dataset.mode === mode) return;
      send.dataset.mode = mode;
      const icon = send.firstElementChild;
      icon.animate([{ scale: 1, rotate: '0deg' }, { scale: 0.2, rotate: '-90deg' }], { duration: 110, easing: 'ease-in' }).finished.then(() => {
        icon.textContent = mode === 'send' ? 'send' : 'mic';
        icon.animate([{ scale: 0.2, rotate: '90deg' }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: getComputedStyle(document.documentElement).getPropertyValue('--sp') });
      });
      send.setAttribute('aria-label', has ? 'Send message' : 'Record voice message');
      send.dataset.tip = has ? 'Send' : 'Voice message';
    };
    const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 160) + 'px'; };
    input.addEventListener('input', () => { setMode(); grow(); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { snack('Hold to record a voice message'); return; }
      input.value = ''; grow(); setMode();
      sendMessage(text);
      input.focus();
    });
    $('#emojiBtn', thread).addEventListener('click', () => { input.value += '🌸'; input.dispatchEvent(new Event('input')); input.focus(); });
    $('#backBtn', thread).addEventListener('click', () => { app.dataset.view = 'list'; list.querySelector(`[data-id="${active}"]`)?.focus(); });
    $('#infoBtn', thread).addEventListener('click', () => toggleInfo(!app.hasAttribute('data-info')));
  }
  const nowTime = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  function appendMessage(c, m) {
    c.messages.push(m);
    if (c.id !== active) { c.unread++; renderList(); return; }
    // re-render the previous row's tail state cheaply by rebuilding the log
    const box = $('#msgs', thread);
    box.innerHTML = bubbleRows(c);
    enter(box.lastElementChild, 0, { opacity: 0, translate: m.from === 'me' ? '24px 8px' : '-24px 8px', scale: 0.8 });
    scrollBottom();
    renderList();
  }
  function sendMessage(text) {
    const c = conv();
    const m = { from: 'me', text, time: nowTime(), day: 'Today', read: false };
    appendMessage(c, m);
    const cid = c.id;
    later(() => { m.read = true; if (active === cid) { $('#msgs', thread).innerHTML = bubbleRows(c); scrollBottom(false); } }, 700);
    later(() => showTyping(cid), 900);
    later(() => {
      hideTyping();
      const reply = D.replies[Math.floor(Math.random() * D.replies.length)];
      const from = c.group ? ['Sana', 'Leo', 'Mira'][Math.floor(Math.random() * 3)] : 'them';
      appendMessage(c, { from, text: reply, time: nowTime(), day: 'Today' });
    }, 2400);
  }
  function showTyping(cid) {
    if (active !== cid) return;
    const c = conv();
    $('#presence', thread).textContent = 'typing…';
    const box = $('#msgs', thread);
    box.insertAdjacentHTML('beforeend', `<li class="flex items-end gap-2 mb-2" id="typingRow" aria-hidden="true"><span class="w-8 flex-none">${avatar(c.name, c.shape, c.tone, 'w-8 h-8')}</span><span class="typing"><i></i><i></i><i></i></span></li>`);
    enter($('#typingRow', box), 0, { opacity: 0, scale: 0.6, translate: '-12px 0' });
    scrollBottom();
  }
  function hideTyping() {
    $('#typingRow', thread)?.remove();
    const p = $('#presence', thread); const c = conv();
    if (p) p.textContent = c.group ? c.role : c.online ? 'Online' : 'Last seen recently';
  }

  /* ── selection ── */
  function open(id, focusComposer = false) {
    active = id;
    const c = conv();
    if (c.unread) { c.unread = 0; announce(`Conversation with ${c.name} opened, marked as read`); }
    renderList(); renderThread(); renderInfo();
    app.dataset.view = 'thread';
    enter($('#msgs', thread), 0, { opacity: 0, translate: '0 10px', scale: 1 });
    if (focusComposer) $('#msgInput', thread).focus({ preventScroll: true });
  }
  list.addEventListener('click', e => { const b = e.target.closest('.conv'); if (b) open(b.dataset.id, true); });
  $('#convSearch', main).addEventListener('input', e => { search = e.target.value.trim().toLowerCase(); renderList(); });
  $('#convTabs', main).addEventListener('tabchange', e => { filter = e.detail.dataset.f; renderList(); });

  renderList(); renderThread(); renderInfo();
  // first conversation is shown on desktop; on mobile we start at the list
  const c0 = conv(); c0.unread = 0; renderList();
  if (ctx.query.get('c') && convs.some(c => c.id === ctx.query.get('c'))) open(ctx.query.get('c'));
  else app.dataset.view = 'list';
}
