'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useShell } from '../components/layout/ShellContext';
import { ContactInfo } from '../components/messages/ContactInfo';
import { ConversationList, type ConvFilter } from '../components/messages/ConversationList';
import { Thread } from '../components/messages/Thread';
import { preview } from '../components/messages/util';
import { conversations, replies, type Conversation, type Message } from '../data/messages';
import { enter } from '../lib/motion';

const clone = (): Conversation[] =>
  conversations.map((c, i) => ({ ...c, unread: i === 0 ? 0 : c.unread, messages: c.messages.map(m => ({ ...m })) }));
const nowTime = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** Chat: 1 pane (mobile) → 2 panes (md) → 3 panes (xl). */
export default function Messages() {
  const { params, announce } = useShell();
  // the first conversation is shown on desktop (and marked read); on mobile we start at the list
  const [convs, setConvs] = useState<Conversation[]>(clone);
  const [active, setActive] = useState(conversations[0].id);
  const [filter, setFilter] = useState<ConvFilter>('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'list' | 'thread'>('list');
  const [info, setInfo] = useState(false);
  const [typing, setTyping] = useState<string | null>(null);

  const activeRef = useRef(active);
  activeRef.current = active;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };
  const logRef = useRef<HTMLOListElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const infoBtnRef = useRef<HTMLButtonElement>(null);
  const infoCloseRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /** What should happen to the log after the next commit. */
  const pending = useRef<{ scroll?: 'auto' | 'smooth'; enterLast?: 'me' | 'them'; enterLog?: boolean; focusInput?: boolean }>({ scroll: 'auto' });
  const infoTouched = useRef(false);

  useEffect(() => {
    document.body.classList.add('page-chat');
    return () => { document.body.classList.remove('page-chat'); timers.current.forEach(clearTimeout); };
  }, []);

  useLayoutEffect(() => {
    const p = pending.current; pending.current = {};
    const log = logRef.current;
    if (!log) return;
    if (p.enterLog) enter(log, 0, { opacity: 0, translate: '0 10px', scale: 1 });
    if (p.enterLast) {
      const rows = log.querySelectorAll(':scope > .msg-row');
      enter(rows[rows.length - 1] ?? null, 0, { opacity: 0, translate: p.enterLast === 'me' ? '24px 8px' : '-24px 8px', scale: 0.8 });
    }
    if (p.scroll) log.scrollTo({ top: log.scrollHeight, behavior: p.scroll });
    if (p.focusInput) inputRef.current?.focus({ preventScroll: true });
  });

  // info panel focus handling (skip the initial render)
  useEffect(() => {
    if (!infoTouched.current) return;
    if (info) infoCloseRef.current?.focus();
    else infoBtnRef.current?.focus();
  }, [info]);

  const conv = convs.find(c => c.id === active)!;

  function open(id: string, focusComposer = false) {
    const c = convs.find(x => x.id === id);
    if (!c) return;
    if (c.unread) announce(`Conversation with ${c.name} opened, marked as read`);
    setConvs(cs => cs.map(x => (x.id === id ? { ...x, unread: 0 } : x)));
    setActive(id);
    setTyping(null);
    setView('thread');
    pending.current = { scroll: 'auto', enterLog: true, focusInput: focusComposer };
  }

  // deep link: /messages?c=<id>
  const deepLink = params.get('c');
  useEffect(() => { if (deepLink && conversations.some(c => c.id === deepLink)) open(deepLink); }, [deepLink]);

  function append(cid: string, m: Message) {
    const isActive = activeRef.current === cid;
    setConvs(cs => cs.map(x => (x.id === cid ? { ...x, unread: isActive ? x.unread : x.unread + 1, messages: [...x.messages, m] } : x)));
    if (isActive) pending.current = { scroll: 'smooth', enterLast: m.from === 'me' ? 'me' : 'them' };
  }

  function send(text: string) {
    const c = conv, cid = c.id;
    const m: Message = { from: 'me', text, time: nowTime(), day: 'Today', read: false };
    append(cid, m);
    const idx = c.messages.length;
    later(() => setConvs(cs => cs.map(x => (x.id === cid ? { ...x, messages: x.messages.map((mm, i) => (i === idx ? { ...mm, read: true } : mm)) } : x))), 700);
    later(() => {
      if (activeRef.current !== cid) return;
      setTyping(cid);
      pending.current = { scroll: 'smooth' };
    }, 900);
    later(() => {
      setTyping(null);
      const reply = replies[Math.floor(Math.random() * replies.length)];
      const from = c.group ? ['Sana', 'Leo', 'Mira'][Math.floor(Math.random() * 3)] : 'them';
      append(cid, { from, text: reply, time: nowTime(), day: 'Today' });
    }, 2400);
  }

  const toggleInfo = (next: boolean) => { infoTouched.current = true; setInfo(next); };
  const back = () => {
    setView('list');
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)?.focus());
  };

  const q = search.trim().toLowerCase();
  const items = convs.filter(c => (filter === 'all' || (filter === 'unread' && c.unread > 0) || (filter === 'groups' && c.group))
    && (!q || (c.name + ' ' + preview(c)).toLowerCase().includes(q)));

  return (
    <div ref={listRef} className="msg-app" data-view={view} data-info={info ? '' : undefined}>
      <ConversationList items={items} active={active} filter={filter} onFilter={setFilter} search={search} onSearch={setSearch} onOpen={id => open(id, true)} />
      <Thread c={conv} typing={typing === active} infoOpen={info} onBack={back} onToggleInfo={() => toggleInfo(!info)} onSend={send}
        logRef={logRef} infoBtnRef={infoBtnRef} inputRef={inputRef} />
      <ContactInfo c={conv} onClose={() => toggleInfo(false)} closeRef={infoCloseRef} />
    </div>
  );
}
