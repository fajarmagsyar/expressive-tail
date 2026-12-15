'use client';

import { useEffect, useState } from 'react';
import { activity, activityFeed, type Activity } from '../../data/dashboard';
import { useEnter } from '../../lib/hooks';
import { Icon, LoadingIndicator, Shape, TONE } from '../ui';

type Item = Activity & { id: number; fresh?: boolean };

function ActivityItem({ a }: { a: Item }) {
  const ref = useEnter<HTMLLIElement>(0, !!a.fresh, { opacity: 0, translate: '0 -16px', scale: 0.8 });
  return (
    <li ref={ref} className="relative flex gap-3">
      <span className="relative z-10 w-10 h-10 grid place-items-center flex-none">
        <Shape shape="cookie6" fill={TONE[a.tone].fill} className="absolute inset-0 w-10 h-10" />
        <Icon name={a.icon} filled className="relative text-[20px]" style={{ color: TONE[a.tone].ink }} />
      </span>
      {/* sample text contains trusted <b> markup */}
      <div className="pt-1 min-w-0"><div className="text-sm leading-snug" dangerouslySetInnerHTML={{ __html: a.text }} /><div className="text-xs text-on-surface-variant mt-0.5">{a.time}</div></div>
    </li>
  );
}

export function ActivityFeed() {
  const [items, setItems] = useState<Item[]>(() => activity.map((a, i) => ({ ...a, id: i })));
  useEffect(() => {
    let f = 0;
    const t = setInterval(() => {
      const next = { ...activityFeed[f++ % activityFeed.length], time: 'just now', id: Date.now(), fresh: true };
      setItems(xs => [next, ...xs.map(x => (x.time === 'just now' ? { ...x, time: 'moments ago' } : x))].slice(0, 5));
    }, 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="card sm:col-span-1 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h2 className="headline text-2xl">Activity</h2>
        <span className="flex items-center gap-2 text-sm font-semibold text-primary"><LoadingIndicator className="w-6 h-6" offset={2} label="Live updates" />Live</span>
      </div>
      <ol className="relative flex flex-col gap-5" aria-live="polite">
        <span className="absolute left-5 top-5 bottom-5 w-0.5 -translate-x-1/2 rounded-full bg-outline-variant" aria-hidden="true" />
        {items.map(a => <ActivityItem key={a.id} a={a} />)}
      </ol>
    </section>
  );
}
