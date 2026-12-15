'use client';

import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type Ref, type RefObject } from 'react';
import type { Conversation, Message } from '../../data/messages';
import { cn } from '../../lib/cn';
import { enter, springEasing } from '../../lib/motion';
import { IconButton, useSnackbar } from '../ui';
import { ChatAvatar } from './ChatAvatar';
import { Art } from './Art';
import { presence } from './util';

type Pos = '' | 'first' | 'mid' | 'last';

function MessageRow({ c, m, pos, tail }: { c: Conversation; m: Message; pos: Pos; tail: boolean }) {
  const me = m.from === 'me';
  const sender = me ? 'You' : c.group ? m.from : c.name;
  return (
    <li className={cn('msg-row flex items-end gap-2', me && 'justify-end', tail && 'mb-2')}>
      {!me && (
        <span className="w-8 flex-none" aria-hidden="true">
          {tail && <ChatAvatar name={c.group ? m.from : c.name} shape={c.group ? 'cookie6' : c.shape} tone={c.group ? 'secondary' : c.tone} className="w-8 h-8" />}
        </span>
      )}
      <div className={cn('min-w-0 max-w-full flex flex-col', me ? 'items-end' : 'items-start')}>
        {c.group && !me && (pos === 'first' || pos === '') && <span className="text-xs font-semibold text-on-surface-variant ml-3 mb-1">{m.from}</span>}
        <span className="sr-only">{sender} at {m.time}:</span>
        {m.type === 'image' && m.art ? (
          <div className={cn('msg-img', me && 'ml-auto')} role="img" aria-label={`Image: ${m.text}`}>
            <Art art={m.art} className="w-48 h-48 sm:w-56 sm:h-56 hover-twist" />
            <span className={cn('block text-xs text-on-surface-variant mt-1', me && 'text-right')}>{m.text}</span>
          </div>
        ) : (
          <div className={cn('bubble', me ? 'me' : 'them')} data-pos={pos || undefined}>
            {m.text.split('\n').map((line, i) => <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>)}
          </div>
        )}
        {m.reactions && (
          <span className={cn('reacts', me ? 'mr-2' : 'ml-2')} aria-label={`Reactions: ${m.reactions.join(' ')}`}>
            {m.reactions.map((r, i) => <span key={i}>{r}</span>)}
          </span>
        )}
        {tail && (
          <span className="text-[11px] text-on-surface-variant mt-1 mx-2 flex items-center gap-1">
            {m.time}
            {me && <span className={cn('ms text-[14px]', m.read && 'text-primary filled')} aria-label={m.read ? 'Read' : 'Sent'}>{m.read ? 'done_all' : 'check'}</span>}
          </span>
        )}
      </div>
    </li>
  );
}

function TypingRow({ c }: { c: Conversation }) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => { enter(ref.current, 0, { opacity: 0, scale: 0.6, translate: '-12px 0' }); }, []);
  return (
    <li ref={ref} className="flex items-end gap-2 mb-2" aria-hidden="true">
      <span className="w-8 flex-none"><ChatAvatar name={c.name} shape={c.shape} tone={c.tone} className="w-8 h-8" /></span>
      <span className="typing"><i /><i /><i /></span>
    </li>
  );
}

/** Day separators + bubble grouping (first / mid / last of a run from the same sender on the same day). */
function rows(c: Conversation) {
  const out: ReactNode[] = [];
  let day: string | null = null;
  const same = (m: Message, o?: Message) => !!o && o.from === m.from && o.day === m.day;
  c.messages.forEach((m, i) => {
    if (m.day !== day) { day = m.day; out.push(<li key={`d${i}`} className="day-sep" role="separator" aria-label={m.day}><span>{m.day}</span></li>); }
    const prev = c.messages[i - 1], next = c.messages[i + 1];
    const pos: Pos = same(m, prev) && same(m, next) ? 'mid' : same(m, next) ? 'first' : same(m, prev) ? 'last' : '';
    out.push(<MessageRow key={i} c={c} m={m} pos={pos} tail={!same(m, next)} />);
  });
  return out;
}

/** Composer: auto-growing textarea, emoji, and a mic button that morphs into send when there is text. */
function Composer({ c, onSend, inputRef }: { c: Conversation; onSend: (text: string) => void; inputRef: RefObject<HTMLTextAreaElement | null> }) {
  const snack = useSnackbar();
  const [text, setText] = useState('');
  const has = text.trim().length > 0;
  const mode = has ? 'send' : 'mic';
  const [icon, setIcon] = useState<'mic' | 'send'>('mic');
  const iconRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const swapped = useRef(false);

  // icon morph: shrink + rotate out, swap glyph, spring back in
  useEffect(() => {
    const el = iconRef.current;
    if (!el || icon === mode) return;
    let cancelled = false;
    const out = el.animate([{ scale: 1, rotate: '0deg' }, { scale: 0.2, rotate: '-90deg' }], { duration: 110, easing: 'ease-in' });
    out.finished.then(() => { if (!cancelled) { swapped.current = true; setIcon(mode); } }, () => {});
    return () => { cancelled = true; out.cancel(); };
  }, [mode]);
  useEffect(() => {
    if (!swapped.current) return;
    swapped.current = false;
    iconRef.current?.animate([{ scale: 0.2, rotate: '90deg' }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: springEasing() || 'ease-out' });
  }, [icon]);

  const grow = () => { const el = inputRef.current; if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 160) + 'px'; };
  useEffect(grow, [text]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) { snack('Hold to record a voice message'); return; }
    setText('');
    onSend(v);
    inputRef.current?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); formRef.current?.requestSubmit(); }
  };
  return (
    <form ref={formRef} className="composer flex items-end gap-2 p-3 sm:p-4 flex-none" onSubmit={submit}>
      <IconButton icon="add_circle" label="Add attachment" size="md" className="flex-none" data-tip="Attach" onClick={() => snack('Pick a file to attach')} />
      <div className="flex-1 min-w-0 flex items-end gap-1 min-h-14 pl-5 pr-1.5 py-1.5 rounded-[28px] bg-surface-container-high focus-within:bg-surface-container-highest focus-within:shadow-[inset_0_0_0_2px_var(--md-primary)] transition">
        <textarea ref={inputRef} rows={1} placeholder="Message" aria-label={`Message ${c.name}`} value={text} onChange={e => setText(e.target.value)} onKeyDown={onKey}
          className="flex-1 min-w-0 bg-transparent outline-none resize-none py-2.5 text-base max-h-40 placeholder:text-on-surface-variant" />
        <IconButton icon="mood" label="Insert emoji" className="flex-none" data-tip="Emoji" onClick={() => { setText(t => t + '🌸'); inputRef.current?.focus(); }} />
      </div>
      <button type="submit" className="send ibtn md v-filled sl spring flex-none" aria-label={has ? 'Send message' : 'Record voice message'} data-tip={has ? 'Send' : 'Voice message'} data-mode={mode}>
        <span ref={iconRef} className="ms" aria-hidden="true">{icon}</span>
      </button>
    </form>
  );
}

export interface ThreadProps {
  c: Conversation;
  typing: boolean;
  infoOpen: boolean;
  onBack: () => void;
  onToggleInfo: () => void;
  onSend: (text: string) => void;
  logRef: Ref<HTMLOListElement>;
  infoBtnRef: Ref<HTMLButtonElement>;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

/** Middle pane: header, message log, composer. */
export function Thread({ c, typing, infoOpen, onBack, onToggleInfo, onSend, logRef, infoBtnRef, inputRef }: ThreadProps) {
  const snack = useSnackbar();
  return (
    <section className="msg-thread card bg-surface-container-low flex flex-col min-h-0 overflow-hidden" aria-label="Conversation">
      <header className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-b border-outline-variant/60 flex-none">
        <IconButton icon="arrow_back" label="Back to conversations" className="md:hidden" data-tip="Back" onClick={onBack} />
        <span className="relative flex-none">
          <ChatAvatar name={c.name} shape={c.shape} tone={c.tone} className="w-11 h-11" />
          {c.online && <span className="absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full bg-primary ring-[3px] ring-surface-container-low" aria-hidden="true" />}
        </span>
        <div className="flex-1 min-w-0">
          <h2 className="headline text-lg truncate">{c.name}</h2>
          <div className="text-xs text-on-surface-variant truncate">{typing ? 'typing…' : presence(c)}</div>
        </div>
        <IconButton icon="call" label="Voice call" data-tip="Voice call" onClick={() => snack(`Calling ${c.name}…`)} />
        <IconButton icon="videocam" label="Video call" className="hidden sm:inline-grid" data-tip="Video call" onClick={() => snack(`Starting video with ${c.name}…`)} />
        <IconButton ref={infoBtnRef} icon="info" label="Contact details" className="xl:hidden" data-tip="Details" aria-pressed={infoOpen} onClick={onToggleInfo} />
      </header>
      <ol key={`log-${c.id}`} ref={logRef} className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-4 flex flex-col gap-[3px]" role="log" aria-live="polite" aria-relevant="additions" aria-label={`Messages with ${c.name}`}>
        {rows(c)}
        {typing && <TypingRow c={c} />}
      </ol>
      <Composer key={`composer-${c.id}`} c={c} onSend={onSend} inputRef={inputRef} />
    </section>
  );
}
