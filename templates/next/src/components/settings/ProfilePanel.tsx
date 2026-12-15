'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { loadingIndicator } from 'expressivetail';
import { avatarShapes, shapeLabel } from '../../data/settings';
import { cn } from '../../lib/cn';
import { Icon, MorphPath, Shape, useSnackbar } from '../ui';

const DEFAULTS = { name: 'Rae Andersen', email: 'rae@bloom.store', bio: 'Running Bloom Store since 2019. Plants, lamps and good coffee.' };
const initialsOf = (n: string) => n.trim().split(/\s+/).map(p => p[0] || '').join('').slice(0, 2).toUpperCase() || '?';

function SavingIndicator() {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => loadingIndicator(ref.current!), []);
  return <svg viewBox="0 0 48 48" className="w-7 h-7" aria-hidden="true"><path ref={ref} fill="currentColor" /></svg>;
}

export function ProfilePanel() {
  const snack = useSnackbar();
  const [shape, setShape] = useState(avatarShapes[0]);
  const picker = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(DEFAULTS.name);
  const [email, setEmail] = useState(DEFAULTS.email);
  const [bio, setBio] = useState(DEFAULTS.bio);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!saving) return;
    const t = setTimeout(() => { setSaving(false); snack('Profile saved'); }, 1100);
    return () => clearTimeout(t);
  }, [saving]);

  const onPickerKey = (e: KeyboardEvent) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    const i = avatarShapes.indexOf(shape);
    if (step === undefined) return;
    e.preventDefault();
    const n = avatarShapes[(i + step + avatarShapes.length) % avatarShapes.length];
    setShape(n);
    picker.current?.querySelector<HTMLElement>(`[data-s="${n}"]`)?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = { name: name.trim() ? '' : 'Name can’t be empty.', email: /^\S+@\S+\.\S+$/.test(email) ? '' : 'Enter a valid email address.' };
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.email) return emailRef.current?.focus();
    setSaving(true);
  };
  const reset = () => { setName(DEFAULTS.name); setEmail(DEFAULTS.email); setBio(DEFAULTS.bio); setErrors({}); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-4">
      <section className="card bg-surface-container-low p-7 flex flex-col items-center text-center" aria-labelledby="avTitle">
        <h2 id="avTitle" className="headline text-xl self-start">Avatar</h2>
        <svg viewBox="0 0 48 48" className="w-36 h-36 mt-4" role="img" aria-label="Your avatar">
          <g className="spin-slow"><MorphPath shape={shape} fill="var(--md-tertiary-container)" /></g>
          <text x="24" y="29.5" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--md-on-tertiary-container)">{initialsOf(name)}</text>
        </svg>
        <p className="text-sm text-on-surface-variant mt-4 mb-3" id="shapeLbl">Pick a shape. It shows next to your name everywhere.</p>
        <div ref={picker} role="radiogroup" aria-labelledby="shapeLbl" className="grid grid-cols-4 gap-2" onKeyDown={onPickerKey}>
          {avatarShapes.map(s => (
            <button key={s} type="button" role="radio" className="shape-opt" aria-checked={s === shape} tabIndex={s === shape ? 0 : -1} data-s={s} aria-label={shapeLabel(s)} onClick={() => setShape(s)}>
              <Shape shape={s} className="w-8 h-8" />
            </button>
          ))}
        </div>
      </section>
      <section className="card bg-surface-container-low p-7" aria-labelledby="pfTitle">
        <h2 id="pfTitle" className="headline text-xl mb-5">Personal details</h2>
        <form className="grid sm:grid-cols-2 gap-4" noValidate onSubmit={submit} onReset={reset}>
          <label className={cn('tf filled', errors.name && 'tf-error')}>
            <input ref={nameRef} id="pfName" placeholder=" " value={name} onChange={e => setName(e.target.value)} autoComplete="name" required aria-invalid={!!errors.name} aria-describedby="pfName-h" /><span>Full name</span>
          </label>
          <label className={cn('tf filled has-icon', errors.email && 'tf-error')}>
            <Icon name="mail" className="tf-icon" />
            <input ref={emailRef} id="pfEmail" type="email" placeholder=" " value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required aria-invalid={!!errors.email} aria-describedby="pfEmail-h" /><span>Email</span>
          </label>
          <p id="pfName-h" className={cn('tf-help -mt-3 sm:col-start-1', errors.name && 'err')}>{errors.name}</p>
          <p id="pfEmail-h" className={cn('tf-help -mt-3', errors.email && 'err')}>{errors.email}</p>
          <label className="tf filled"><select id="pfRole" defaultValue="Owner"><option>Owner</option><option>Admin</option><option>Staff</option></select><span>Role</span><Icon name="expand_more" className="tf-trail" /></label>
          <label className="tf filled"><select id="pfTz" defaultValue="Europe/Copenhagen (UTC+1)"><option>Europe/Copenhagen (UTC+1)</option><option>America/New_York (UTC−5)</option><option>Asia/Tokyo (UTC+9)</option></select><span>Time zone</span><Icon name="expand_more" className="tf-trail" /></label>
          <label className="tf filled sm:col-span-2"><textarea id="pfBio" placeholder=" " rows={3} maxLength={160} aria-describedby="pfBio-h" value={bio} onChange={e => setBio(e.target.value)} /><span>Bio</span></label>
          <p id="pfBio-h" className="tf-help -mt-3 sm:col-span-2 text-right" aria-live="polite">{bio.length} / 160</p>
          <div className="sm:col-span-2 flex flex-wrap justify-end gap-2 pt-2">
            <button type="reset" className="btn btn-sm v-text sl spring">Reset</button>
            <button type="submit" className="btn btn-md v-filled sl spring" disabled={saving} aria-busy={saving || undefined}>
              {saving ? <><SavingIndicator /><span>Saving…</span></> : <><Icon name="save" /><span>Save changes</span></>}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
