'use client';

import { useEffect, useState } from 'react';
import { setTheme } from 'expressivetail';
import { densityPreview, notificationGroups, themes, type ThemeChoice } from '../../data/settings';
import { cn } from '../../lib/cn';
import { useShell } from '../layout/ShellContext';
import { ConnectedGroup, Icon, useSnackbar } from '../ui';
import { SwitchRow } from './SwitchRow';

export function NotificationsPanel() {
  const snack = useSnackbar();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {notificationGroups.map(g => (
        <section key={g.title} className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby={`ng-${g.title}`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 grid place-items-center rounded-sm bg-secondary-container text-on-secondary-container" aria-hidden="true"><Icon name={g.icon} /></span>
            <h2 id={`ng-${g.title}`} className="headline text-xl">{g.title}</h2>
          </div>
          <div className="xlist">
            {g.rows.map(r => <SwitchRow key={r.id} {...r} defaultChecked={r.on} onChange={e => snack(`${r.label} notifications ${e.target.checked ? 'on' : 'off'}`)} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

const readTheme = (): ThemeChoice => {
  let stored: string | null = null;
  try { stored = localStorage.getItem('et-theme'); } catch { /* storage blocked */ }
  return stored === 'light' || stored === 'dark' ? stored : 'system';
};
const readReduceMotion = () => {
  try { if (localStorage.getItem('et-reduce-motion') === '1') return true; } catch { /* storage blocked */ }
  return document.documentElement.classList.contains('reduce-motion');
};

export function AppearancePanel() {
  const snack = useSnackbar();
  const { announce } = useShell();
  // null until mounted: the real values live in localStorage / <html class>, which the server can't see
  const [theme, setChoice] = useState<ThemeChoice | null>(null);
  const [reduce, setReduce] = useState(false);
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  // read after mount and stay in sync with other controls (e.g. the top-bar theme button) via <html class>
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => { setChoice(readTheme()); setReduce(root.classList.contains('reduce-motion')); };
    setChoice(readTheme());
    setReduce(readReduceMotion());
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // "System" follows the OS preference live
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => document.documentElement.classList.toggle('dark', mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [theme]);

  const pickTheme = (v: ThemeChoice) => {
    if (v === 'system') {
      try { localStorage.removeItem('et-theme'); } catch { /* storage blocked */ }
      document.documentElement.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches);
    } else setTheme(v === 'dark');
    setChoice(v);
    announce(`Theme: ${v}`);
  };
  const toggleReduce = (on: boolean) => {
    document.documentElement.classList.toggle('reduce-motion', on);
    try { localStorage.setItem('et-reduce-motion', on ? '1' : '0'); } catch { /* storage blocked */ }
    setReduce(on);
    snack(on ? 'Motion reduced' : 'Springs are back');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
      <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="thTitle">
        <h2 id="thTitle" className="headline text-xl">Theme</h2>
        <p className="text-sm text-on-surface-variant mt-1 mb-5">Bloom adapts every color role for light and dark.</p>
        <fieldset className="grid sm:grid-cols-3 gap-3"><legend className="sr-only">Theme</legend>
          {themes.map(([v, l, ic]) => (
            <label key={v} className="rcard p-4">
              <input type="radio" name="theme" value={v} checked={theme === v} onChange={() => pickTheme(v)} />
              <span className="rcheck" aria-hidden="true"><Icon name="check" /></span>
              <span className={cn('block rounded-md overflow-hidden h-24 relative', v === 'dark' ? 'dark' : 'et-light')} style={{ background: 'var(--md-surface)' }} aria-hidden="true">
                {v === 'system' && <span className="absolute inset-0 dark" style={{ background: 'var(--md-surface)', clipPath: 'polygon(100% 0,100% 100%,0 100%)' }} />}
                <span className="absolute left-3 top-3 w-12 h-12 rounded-full" style={{ background: 'var(--md-primary-container)' }} />
                <span className="absolute left-3 right-3 bottom-3 h-3 rounded-full" style={{ background: 'var(--md-primary)' }} />
                <span className="absolute right-3 top-4 w-10 h-2.5 rounded-full" style={{ background: 'var(--md-tertiary)' }} />
              </span>
              <span className="flex items-center gap-2 mt-3 font-semibold"><Icon name={ic} />{l}</span>
            </label>
          ))}
        </fieldset>
      </section>
      <section className="card bg-surface-container-low p-6 sm:p-7 flex flex-col gap-5" aria-labelledby="mtTitle">
        <h2 id="mtTitle" className="headline text-xl">Motion & density</h2>
        <div className="xlist">
          <SwitchRow id="reduceMotion" label="Reduce motion" desc="Turn springs and spinning shapes into instant changes." checked={reduce} onChange={e => toggleReduce(e.target.checked)} />
        </div>
        <div>
          <div className="label-caps mb-2" aria-hidden="true">Density</div>
          <ConnectedGroup label="Density" showCheck value={density} onChange={setDensity}
            options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
          <div className="density-demo xlist mt-4" data-density={density} aria-label="Density preview">
            {densityPreview.map((n, i) => (
              <div key={n} className="dd-row flex items-center gap-3 px-4 py-3 bg-surface-container-lowest text-sm">
                <span className={cn('w-2.5 h-2.5 rounded-full', ['bg-primary', 'bg-tertiary', 'bg-secondary'][i])} aria-hidden="true" />
                <span className="flex-1 font-medium">{n}</span><span className="text-on-surface-variant">#1048{i}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
