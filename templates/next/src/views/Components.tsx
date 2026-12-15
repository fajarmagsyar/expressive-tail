'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sectionHtml, sectionMeta, sections, type SectionId } from '../data/components';
import { useShell } from '../components/layout/ShellContext';
import { DEMOS } from '../components/showcase/demos';
import { copyText } from '../components/showcase/kit';
import { Icon, IconButton, PageHeader, useSnackbar } from '../components/ui';
import { cn } from '../lib/cn';

function Section({ id, label }: { id: SectionId; label: string }) {
  const snack = useSnackbar();
  const [copied, setCopied] = useState(false);
  const [sub, wide] = sectionMeta[id];
  const Demo = DEMOS[id];
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = async () => {
    await copyText(sectionHtml(id));
    setCopied(true);
    snack(`${label} HTML copied`);
  };
  return (
    <section id={`c-${id}`} data-sec={id} aria-labelledby={`h-${id}`} style={{ '--tf-bg': 'var(--md-surface-container-low)' } as CSSProperties}
      className={cn('card bg-surface-container-low p-5 sm:p-7 scroll-mt-40 min-w-0', wide && 'xl:col-span-2')}>
      <div className="flex items-start gap-3 mb-5">
        <div className="flex-1 min-w-0">
          <h2 id={`h-${id}`} className="headline text-2xl outline-none" tabIndex={-1}>{label}</h2>
          <p className="text-sm text-on-surface-variant mt-1">{sub}</p>
        </div>
        <IconButton icon={copied ? 'check' : 'content_copy'} label={`Copy ${label} HTML`} data-tip="Copy HTML" className="flex-none" onClick={copy} />
      </div>
      <div className="flex flex-col gap-6 min-w-0"><Demo /></div>
    </section>
  );
}

export default function Components() {
  const { navigate } = useShell();
  const [current, setCurrent] = useState<SectionId | null>(null);
  const nav = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  // scroll spy: highlight the chip of the section under the sticky nav
  useEffect(() => {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setCurrent((en.target as HTMLElement).dataset.sec as SectionId); });
    }, { rootMargin: '-140px 0px -60% 0px' });
    grid.current?.querySelectorAll('[data-sec]').forEach(s => spy.observe(s));
    return () => spy.disconnect();
  }, []);
  useEffect(() => {
    if (current) nav.current?.querySelector(`[data-jump="${current}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [current]);

  const jump = (id: SectionId) => {
    const s = document.getElementById(`c-${id}`);
    if (!s) return;
    s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    s.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title="Components" sub="Every Bloom building block, live. Copy the HTML for any section."
        actions={<a href="/help" className="btn btn-sm v-tonal sl spring" onClick={e => { e.preventDefault(); navigate('/help'); }}><Icon name="menu_book" />Usage notes</a>} />
      <nav aria-label="Component sections" className="min-w-0 sticky top-[80px] z-30 -mx-3 md:-mx-6 px-3 md:px-6 py-2 bg-surface/85 backdrop-blur-xl">
        <div ref={nav} className="cnav flex gap-2 overflow-x-auto">
          {sections.map(([id, l]) => (
            <button key={id} type="button" className="chip sl spring flex-none" data-jump={id} aria-current={current === id ? 'true' : undefined} onClick={() => jump(id)}>{l}</button>
          ))}
        </div>
      </nav>
      <div ref={grid} className="grid grid-cols-1 xl:grid-cols-2 xl:grid-flow-row-dense items-start gap-4 min-w-0">
        {sections.map(([id, l]) => <Section key={id} id={id} label={l} />)}
      </div>
    </div>
  );
}
