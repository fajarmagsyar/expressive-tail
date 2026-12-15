'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { reducedMotion, wavyLinear, type ProgressController } from 'expressivetail';
import { invoices, passwordStrength, plans, sessions as allSessions, strengthLevels } from '../../data/settings';
import { leave } from '../../lib/motion';
import { Button, Icon, IconButton, Shape, StatusPill, useSnackbar } from '../ui';
import { SwitchRow } from './SwitchRow';

function PasswordField({ id, label, auto, value, onChange }: { id: string; label: string; auto: string; value: string; onChange: (v: string) => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <label className="tf filled"><input id={id} type={shown ? 'text' : 'password'} placeholder=" " autoComplete={auto} className="pr-14!" value={value} onChange={e => onChange(e.target.value)} /><span>{label}</span></label>
      <IconButton icon={shown ? 'visibility_off' : 'visibility'} label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`} className="absolute right-2 top-2" aria-pressed={shown} onClick={() => setShown(!shown)} />
    </div>
  );
}

function StrengthMeter({ level }: { level: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const ctrl = useRef<ProgressController | null>(null);
  useEffect(() => {
    const c = wavyLinear(ref.current!, { value: 0, color: 'var(--md-error)' });
    ctrl.current = c;
    return () => { c.destroy(); ctrl.current = null; };
  }, []);
  useEffect(() => {
    ctrl.current?.set(level / 4);
    (ref.current?.firstChild as Element | null)?.setAttribute('stroke', strengthLevels[level][1]);
  }, [level]);
  return <svg ref={ref} className="w-full h-4 block" role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={level} aria-valuetext={level ? strengthLevels[level][0] : undefined} />;
}

export function SecurityPanel() {
  const snack = useSnackbar();
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [cf, setCf] = useState('');
  const [err, setErr] = useState('');
  const [sessions, setSessions] = useState(allSessions);
  const list = useRef<HTMLUListElement>(null);
  const othersBtn = useRef<HTMLButtonElement>(null);
  const level = passwordStrength(nw);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const s = passwordStrength(nw);
    const msg = !cur ? 'Enter your current password.' : s < 3 ? 'Choose a stronger new password.' : nw !== cf ? 'The new passwords don’t match.' : '';
    setErr(msg);
    if (msg) { document.getElementById(!cur ? 'pwCur' : nw !== cf && s >= 3 ? 'pwConf' : 'pwNew')?.focus(); return; }
    setCur(''); setNw(''); setCf('');
    snack('Password updated');
  };

  const animateOut = async (ids: string[]) => {
    const els = ids.map(id => list.current?.querySelector(`[data-id="${id}"]`)).filter(Boolean) as Element[];
    if (!reducedMotion()) await Promise.all(els.map(leave));
    setSessions(ss => ss.filter(s => !ids.includes(s.id)));
  };
  const signOut = async (id: string, device: string) => {
    await animateOut([id]);
    snack(`Signed out ${device}`);
    othersBtn.current?.focus();
  };
  const signOutOthers = async () => {
    const others = sessions.filter(s => !s.me);
    if (!others.length) { snack('No other sessions'); return; }
    await animateOut(others.map(s => s.id));
    snack(`Signed out ${others.length} other session${others.length > 1 ? 's' : ''}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="pwTitle">
        <h2 id="pwTitle" className="headline text-xl mb-5">Change password</h2>
        <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
          <input type="text" autoComplete="username" defaultValue="rae@bloom.store" className="sr-only" tabIndex={-1} aria-hidden="true" />
          <PasswordField id="pwCur" label="Current password" auto="current-password" value={cur} onChange={setCur} />
          <PasswordField id="pwNew" label="New password" auto="new-password" value={nw} onChange={setNw} />
          <div>
            <StrengthMeter level={level} />
            <div className="flex flex-wrap justify-between gap-x-3 text-xs mt-1.5">
              <span className="font-semibold text-on-surface-variant" aria-live="polite" style={level ? { color: strengthLevels[level][1] } : undefined}>
                {level ? `Strength: ${strengthLevels[level][0]}` : strengthLevels[0][0]}
              </span>
              <span className="text-on-surface-variant">12+ characters, mix it up</span>
            </div>
          </div>
          <PasswordField id="pwConf" label="Confirm new password" auto="new-password" value={cf} onChange={setCf} />
          <p className="tf-help err -mt-2" aria-live="polite">{err}</p>
          <div className="flex justify-end"><Button type="submit" size="md" icon="lock_reset">Update password</Button></div>
        </form>
      </section>
      <div className="flex flex-col gap-4">
        <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="tfaTitle">
          <h2 id="tfaTitle" className="headline text-xl mb-4">Two-factor authentication</h2>
          <div className="xlist">
            <SwitchRow id="tfa" label="Authenticator app" desc="Require a 6-digit code when signing in on a new device." defaultChecked onChange={e => snack(`Authenticator app ${e.target.checked ? 'enabled' : 'disabled'}`)} />
            <SwitchRow id="tfaSms" label="SMS backup" desc="Text a code to •••• 4417 if the app isn’t available." onChange={e => snack(`SMS backup ${e.target.checked ? 'enabled' : 'disabled'}`)} />
          </div>
        </section>
        <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="sesTitle">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 id="sesTitle" className="headline text-xl">Active sessions</h2>
            <Button ref={othersBtn} size="xs" variant="text" onClick={signOutOthers}>Sign out others</Button>
          </div>
          <ul ref={list} className="xlist">
            {sessions.map(s => (
              <li key={s.id} data-id={s.id} className="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">
                <span className="ms w-10 h-10 grid place-items-center rounded-full bg-secondary-container text-on-secondary-container flex-none" aria-hidden="true">{s.icon}</span>
                <div className="flex-1 min-w-0"><div className="font-semibold truncate">{s.device}</div><div className="text-xs text-on-surface-variant">{s.where}</div></div>
                {s.me ? <StatusPill status="ok">This device</StatusPill>
                  : <Button size="xs" variant="tonal" className="flex-none" aria-label={`Sign out ${s.device}`} onClick={() => signOut(s.id, s.device)}>Sign out</Button>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function BillingPanel() {
  const snack = useSnackbar();
  const [plan, setPlan] = useState('growth');
  return (
    <div className="grid grid-cols-1 gap-4">
      <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="planTitle">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5"><h2 id="planTitle" className="headline text-xl">Plan</h2><span className="text-sm text-on-surface-variant">Billed monthly · cancel anytime</span></div>
        <fieldset className="grid md:grid-cols-3 gap-3"><legend className="sr-only">Choose a plan</legend>
          {plans.map(p => (
            <label key={p.key} className="rcard p-6">
              <input type="radio" name="plan" value={p.key} checked={plan === p.key} onChange={() => { setPlan(p.key); snack(`Switched to ${p.name} plan`); }} />
              <span className="rcheck" aria-hidden="true"><Icon name="check" /></span>
              <Shape shape={p.shape} className="w-12 h-12" />
              <span className="block headline text-xl mt-4">{p.name}{p.key === 'growth' && <> <span className="pill warn align-middle ml-1 text-xs">Popular</span></>}</span>
              <span className="block mt-1"><span className="display text-[44px]">${p.price}</span><span className="text-sm opacity-75"> / month</span></span>
              <span className="block text-sm opacity-80 mt-1">{p.desc}</span>
              <span className="flex flex-col gap-1.5 mt-4 text-sm">
                {p.features.map(f => <span key={f} className="flex items-center gap-2"><Icon name="check_circle" className="text-[18px] text-primary" />{f}</span>)}
              </span>
            </label>
          ))}
        </fieldset>
      </section>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4">
        <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="pmTitle">
          <h2 id="pmTitle" className="headline text-xl mb-5">Payment method</h2>
          <div className="relative overflow-hidden rounded-xl bg-tertiary text-on-tertiary p-6 aspect-[1.6] max-w-[360px] flex flex-col justify-between">
            <Shape shape="cookie12" fill="var(--md-on-tertiary)" className="absolute -right-10 -top-10 w-44 h-44 opacity-30 spin-slow" />
            <div className="flex justify-between items-start relative"><Icon name="contactless" filled className="text-[32px]" /><span className="font-semibold">VISA</span></div>
            <div className="relative">
              <div className="text-lg sm:text-xl tracking-[0.16em] sm:tracking-[0.2em] font-semibold whitespace-nowrap" role="img" aria-label="Card ending in 4242">•••• •••• •••• 4242</div>
              <div className="flex justify-between text-sm opacity-85 mt-2"><span>Rae Andersen</span><span role="img" aria-label="Expires 08/28">08/28</span></div>
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <Button variant="tonal" icon="edit" onClick={() => snack('Card editor would open here')}>Update card</Button>
            <Button variant="text" onClick={() => snack('Add a backup payment method')}>Add backup</Button>
          </div>
        </section>
        <section className="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="invTitle">
          <h2 id="invTitle" className="headline text-xl mb-5">Invoices</h2>
          <ul className="xlist">
            {invoices.map(([d, a, id]) => (
              <li key={id} className="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">
                <span className="ms w-10 h-10 grid place-items-center rounded-sm bg-primary-container text-on-primary-container flex-none" aria-hidden="true">receipt</span>
                <div className="flex-1 min-w-0"><div className="font-semibold">{d}</div><div className="text-xs text-on-surface-variant truncate">{id}</div></div>
                <span className="pill ok hidden sm:inline-flex">Paid</span>
                <span className="font-bold tabular-nums w-14 text-right">${a}.00</span>
                <IconButton icon="download" label={`Download ${id} PDF`} data-tip="Download PDF" onClick={() => snack(`Downloading ${id}.pdf`)} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
