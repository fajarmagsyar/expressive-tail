'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { shapePath } from 'expressivetail';
import { faqs, shortcuts, topics, type Topic } from '../data/help';
import { useShell } from '../components/layout/ShellContext';
import { Icon, IconButton, Shape, TONE } from '../components/ui';
import { cn } from '../lib/cn';
import { enter } from '../lib/motion';

const MARK = 'bg-tertiary-container text-on-tertiary-container rounded-[4px] [box-decoration-break:clone] shadow-[0_0_0_2px_var(--md-tertiary-container)]';
/** Wrap case-insensitive matches of `q` in <mark>. */
function mark(text: string, q: string): ReactNode {
  if (!q) return text;
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i} className={MARK}>{part}</mark> : part));
}

const filter = (q: string, topic: string | null) => faqs.filter(f => (!topic || f.topic === topic) && (!q || (f.q + ' ' + f.a).toLowerCase().includes(q)));
const countLabel = (q: string, topic: string | null) => {
  const n = filter(q, topic).length;
  return `${n} ${n === 1 ? 'answer' : 'answers'}${topic ? ' in ' + topics.find(t => t.key === topic)?.title : ''}`;
};

function ShapeIcon({ t }: { t: Topic }) {
  return (
    <span className="relative grid place-items-center flex-none" style={{ width: 56, height: 56 }} aria-hidden="true">
      <Shape shape={t.shape} fill={TONE[t.tone].fill} className="absolute inset-0 w-full h-full" />
      <span className="ms filled relative" style={{ fontSize: 26, color: TONE[t.tone].ink }}>{t.icon}</span>
    </span>
  );
}

const HERO = [
  { shape: 'flower8', tf: 'translate(150 20) scale(5)', fill: 'var(--md-primary)', spin: 'spin-slow' },
  { shape: 'sunny', tf: 'translate(40 170) scale(2.4)', fill: 'var(--md-tertiary)', spin: 'spin-rev' },
  { shape: 'clover4', tf: 'translate(320 200) scale(1.4)', fill: 'var(--md-on-primary-container)', spin: 'spin-slow' },
].map(h => ({ ...h, d: shapePath(h.shape) }));

export default function Help() {
  const { navigate, announce } = useShell();
  const [input, setInput] = useState('');
  const [q, setQ] = useState(''); // debounced, lower-cased query that drives the list
  const [topic, setTopic] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const faqTitle = useRef<HTMLHeadingElement>(null);
  const topicsRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const run = (value: string, t = topic) => { const nq = value.trim().toLowerCase(); setQ(nq); announce(countLabel(nq, t)); };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => { topicsRef.current?.querySelectorAll('.topic').forEach((el, i) => enter(el, i)); }, []);

  const items = filter(q, topic);
  const go = (to: string) => (e: MouseEvent) => { e.preventDefault(); navigate(to); };
  const scrollToFaq = () => faqTitle.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <section className="card lg:col-span-12 bg-primary-container text-on-primary-container relative overflow-hidden px-6 py-10 sm:p-12 @container" aria-labelledby="helpTitle">
        <svg viewBox="0 0 400 300" className="absolute right-[-40px] top-[-30px] w-[34%] xl:w-[40%] min-w-[200px] max-w-[460px] opacity-90 pointer-events-none hidden md:block" aria-hidden="true">
          {HERO.map(h => <g key={h.shape} className={h.spin}><path d={h.d} transform={h.tf} fill={h.fill} /></g>)}
        </svg>
        <div className="relative z-10 max-w-2xl">
          <div className="label-caps text-on-primary-container! opacity-80 mb-3">Help center</div>
          <h1 id="helpTitle" className="display text-[clamp(40px,6vw,76px)] outline-none" tabIndex={-1} data-page-title>How can we help?</h1>
          <form role="search" className="search mt-8 h-16 bg-surface! text-on-surface max-w-xl" onSubmit={e => { e.preventDefault(); clearTimeout(timer.current); run(input); scrollToFaq(); }}>
            <Icon name="search" className="text-on-surface-variant" />
            <input ref={inputRef} type="search" placeholder="Search questions, e.g. refunds" aria-label="Search help articles" aria-controls="faqList" autoComplete="off"
              value={input} onChange={e => { const v = e.target.value; setInput(v); clearTimeout(timer.current); timer.current = setTimeout(() => run(v), 180); }} />
            <IconButton icon="close" label="Clear search" hidden={!q} onClick={() => { clearTimeout(timer.current); setInput(''); setQ(''); inputRef.current?.focus(); }} />
          </form>
          <div className="flex flex-wrap gap-2 mt-4 text-sm" role="group" aria-label="Popular searches">
            <span className="opacity-75 py-1.5">Popular:</span>
            {['refund', 'payout', 'two-factor', 'import'].map(t => (
              <button key={t} type="button" className="chip sl spring bg-surface/50! shadow-none!" onClick={() => { clearTimeout(timer.current); setInput(t); run(t); }}>{t}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="lg:col-span-12" aria-labelledby="topicsTitle">
        <h2 id="topicsTitle" className="headline text-2xl mt-4 mb-4 px-1">Browse by topic</h2>
        <div ref={topicsRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {topics.map(t => {
            const on = topic === t.key;
            return (
              <button key={t.key} type="button" aria-pressed={on}
                className={cn('topic card spring sl text-left bg-surface-container-low hover:bg-surface-container p-5 flex items-center gap-4', on && 'bg-secondary-container! rounded-lg!')}
                onClick={() => { const next = on ? null : t.key; setTopic(next); announce(countLabel(q, next)); if (next) scrollToFaq(); }}>
                <span className="hover-twist"><ShapeIcon t={t} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-lg">{t.title}</span><span className="block text-sm text-on-surface-variant">{t.desc}</span></span>
                <Icon name="chevron_right" className="text-on-surface-variant" />
              </button>
            );
          })}
        </div>
      </section>

      <section className="card lg:col-span-8 bg-surface-container-low p-5 sm:p-7" aria-labelledby="faqTitle">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 ref={faqTitle} id="faqTitle" className="headline text-2xl">Frequently asked</h2>
          <span className="text-sm text-on-surface-variant" aria-live="polite">{countLabel(q, topic)}</span>
        </div>
        <div className="acc" id="faqList">
          {items.map((f, i) => (
            <details key={`${q}|${f.q}`} open={!!q && i === 0}>
              <summary><Icon name="help" className="text-primary" /><span className="flex-1">{mark(f.q, q)}</span><Icon name="expand_more" className="chev" /></summary>
              <div className="acc-body">{mark(f.a, q)}</div>
            </details>
          ))}
        </div>
        <div className="text-center py-12" hidden={items.length > 0}>
          <Shape shape="softBurst" fill="var(--md-secondary-container)" className="w-20 h-20 mx-auto" />
          <p className="font-semibold mt-4">No answers match that search.</p>
          <p className="text-sm text-on-surface-variant mt-1">Try different words, or ask us directly.</p>
          <a href="/messages" className="btn btn-sm v-tonal sl spring mt-4" onClick={go('/messages')}><Icon name="chat" />Chat with support</a>
        </div>
      </section>

      <div className="lg:col-span-4 flex flex-col gap-4">
        <section className="card bg-tertiary-container text-on-tertiary-container p-7" aria-labelledby="contactTitle">
          <h2 id="contactTitle" className="headline text-2xl">Still stuck?</h2>
          <p className="opacity-80 mt-1 text-sm">Real people, usually replying within minutes.</p>
          <div className="xlist mt-5">
            <a href="/messages" onClick={go('/messages')} className="sl spring flex items-center gap-3 p-3 bg-surface/60">
              <span className="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">chat</span>
              <span className="flex-1"><span className="block font-semibold">Live chat</span><span className="block text-xs opacity-75">Avg. reply 3 min</span></span><Icon name="arrow_forward" />
            </a>
            <a href="mailto:support@example.com" className="sl spring flex items-center gap-3 p-3 bg-surface/60">
              <span className="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">mail</span>
              <span className="flex-1 min-w-0"><span className="block font-semibold">Email us</span><span className="block text-xs opacity-75 break-all">support@example.com</span></span><Icon name="arrow_forward" />
            </a>
            <a href="/components" onClick={go('/components')} className="sl spring flex items-center gap-3 p-3 bg-surface/60">
              <span className="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">menu_book</span>
              <span className="flex-1"><span className="block font-semibold">Docs & components</span><span className="block text-xs opacity-75">Everything in the UI kit</span></span><Icon name="arrow_forward" />
            </a>
          </div>
        </section>
        <section className="card bg-surface-container-low p-7" aria-labelledby="kbdTitle">
          <h2 id="kbdTitle" className="headline text-2xl mb-4">Keyboard shortcuts</h2>
          <table className="w-full text-sm">
            <caption className="sr-only">Keyboard shortcuts</caption>
            <thead className="sr-only"><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
            <tbody>
              {shortcuts.map(s => (
                <tr key={s.action} className="border-b border-outline-variant last:border-0">
                  <td className="py-2.5 pr-3 whitespace-nowrap align-top">
                    {s.keys.map((k, i) => <span key={k}>{i > 0 && ' '}<kbd className="kbd">{k}</kbd></span>)}
                    {s.alt && <span className="sr-only"> (or {s.alt})</span>}
                  </td>
                  <td className="py-2.5 text-on-surface-variant">{s.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
