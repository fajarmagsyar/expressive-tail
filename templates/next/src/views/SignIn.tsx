'use client';

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { loadingIndicator, type ShapeName } from 'expressivetail';
import { Button, Icon, IconButton, MorphPath, Shape, SnackbarProvider, useSnackbar } from '../components/ui';
import { cn } from '../lib/cn';

const SETS: ShapeName[][] = [['flower8', 'cookie12', 'sunny'], ['clover4', 'cookie9', 'gem'], ['burst12', 'pentagon', 'cookie6'], ['softBurst', 'clover8', 'pill']];
const GEO = [{ cx: 250, cy: 200, r: 170, fill: 'var(--md-primary)', spin: 'spin-slow' }, { cx: 110, cy: 360, r: 92, fill: 'var(--md-tertiary)', spin: 'spin-rev' }, { cx: 380, cy: 420, r: 56, fill: 'var(--md-on-primary-container)', spin: 'spin-slow' }];

type FieldId = 'siName' | 'siEmail' | 'siPass';

function Field({ id, label, error, children, ...input }: { id: FieldId; label: string; error: string; children?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <label className={cn('tf filled relative', error && 'tf-error')}>
        <input id={id} name={id} placeholder=" " aria-describedby={`${id}-err`} aria-invalid={!!error} {...input} />
        <span>{label}</span>
      </label>
      {children}
      <p id={`${id}-err`} className="text-error text-sm mt-1.5 px-4 min-h-0" aria-live="polite">{error}</p>
    </div>
  );
}

function SubmitLoader() {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => loadingIndicator(ref.current!), []);
  return <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true"><path ref={ref} fill="currentColor" /></svg>;
}

function SignInPage() {
  const snack = useSnackbar();
  const [k, setK] = useState(0);
  const [signup, setSignup] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [values, setValues] = useState<Record<FieldId, string>>({ siName: '', siEmail: '', siPass: '' });
  const [errors, setErrors] = useState<Record<FieldId, string>>({ siName: '', siEmail: '', siPass: '' });
  const [busy, setBusy] = useState(false);
  const refs = { siName: useRef<HTMLInputElement>(null), siEmail: useRef<HTMLInputElement>(null), siPass: useRef<HTMLInputElement>(null) };

  useEffect(() => { document.title = 'Sign in · Bloom Admin'; }, []);
  useEffect(() => {
    const t = setInterval(() => setK(n => (n + 1) % SETS.length), 3600);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!signup) return;
    const t = setTimeout(() => refs.siName.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [signup]);
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => window.location.assign('/'), 1400);
    return () => clearTimeout(t);
  }, [busy]);

  const check = (id: FieldId, raw = values[id]) => {
    const v = raw.trim();
    if (id === 'siEmail') return !v ? 'Enter your email address.' : !/^\S+@\S+\.\S+$/.test(v) ? 'That email doesn’t look right.' : '';
    if (id === 'siPass') return !v ? 'Enter your password.' : signup && v.length < 8 ? 'Use at least 8 characters.' : '';
    return signup && !v ? 'Tell us your name.' : '';
  };
  const bind = (id: FieldId) => ({
    ref: refs[id],
    value: values[id],
    onChange: (e: { target: { value: string } }) => setValues(s => ({ ...s, [id]: e.target.value })),
    onBlur: () => { if (values[id]) setErrors(s => ({ ...s, [id]: check(id) })); },
  });

  const toggleMode = () => {
    setSignup(s => !s);
    setErrors({ siName: '', siEmail: '', siPass: '' });
  };
  const forgot = () => {
    const email = values.siEmail.trim();
    snack(email ? `Reset link sent to ${email}` : 'Enter your email first, then tap “Forgot password?”');
    if (!email) refs.siEmail.current?.focus();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ids: FieldId[] = signup ? ['siName', 'siEmail', 'siPass'] : ['siEmail', 'siPass'];
    const next = { siName: '', siEmail: '', siPass: '' };
    ids.forEach(id => (next[id] = check(id)));
    setErrors(next);
    const bad = ids.find(id => next[id]);
    if (bad) { refs[bad].current?.focus(); return; }
    setBusy(true);
  };

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-surface">
        {/* brand panel */}
        <section className="hidden lg:flex flex-col justify-between m-3 p-12 rounded-2xl bg-primary-container text-on-primary-container relative overflow-hidden" aria-hidden="true">
          <div className="flex items-center gap-3 relative z-10">
            <Shape shape="cookie9" className="w-12 h-12" />
            <span className="headline text-2xl">Bloom Admin</span>
          </div>
          <svg viewBox="0 0 480 520" className="absolute right-[-40px] top-[5%] w-[58%] max-w-[480px] max-h-[56%] overflow-visible">
            {GEO.map((g, i) => <g key={i} className={g.spin}><MorphPath shape={SETS[k][i]} cx={g.cx} cy={g.cy} r={g.r} fill={g.fill} delay={i * 100} /></g>)}
          </svg>
          <div className="relative z-10 max-w-md">
            <p className="display text-[clamp(48px,5vw,80px)]">Run your store with a little bloom.</p>
            <p className="mt-5 text-lg opacity-80">Orders, products, customers and your team, all in one expressive place.</p>
          </div>
        </section>

        {/* form */}
        <section className="flex flex-col items-center justify-center px-5 py-10 sm:px-10">
          <div className="lg:hidden flex items-center gap-3 mb-8 self-start sm:self-center">
            <Shape shape="cookie9" className="w-11 h-11" />
            <span className="headline text-2xl">Bloom Admin</span>
          </div>
          <div className="w-full max-w-[440px]">
            <h1 className="display text-[clamp(40px,6vw,60px)] outline-none" tabIndex={-1} data-page-title id="siTitle">{signup ? 'Create your account.' : 'Welcome back.'}</h1>
            <p className="text-on-surface-variant mt-3">{signup ? 'It takes less than a minute.' : 'Sign in to keep things blooming.'}</p>

            <form className="mt-8 flex flex-col gap-3" noValidate aria-labelledby="siTitle" onSubmit={submit}>
              <div className={cn('grid transition-[grid-template-rows,opacity] duration-(--sd) ease-spring', !signup && 'opacity-0')} style={{ gridTemplateRows: signup ? '1fr' : '0fr' }} inert={!signup}>
                <div className="min-h-0 overflow-hidden">
                  <Field id="siName" label="Full name" autoComplete="name" error={errors.siName} {...bind('siName')} />
                </div>
              </div>
              <Field id="siEmail" label="Email" type="email" autoComplete="email" required error={errors.siEmail} {...bind('siEmail')} />
              <Field id="siPass" label="Password" type={showPass ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} required className="pr-14!" error={errors.siPass} {...bind('siPass')}>
                <IconButton icon={showPass ? 'visibility_off' : 'visibility'} label={showPass ? 'Hide password' : 'Show password'} aria-pressed={showPass} className="absolute right-2 top-2 z-10" onClick={() => setShowPass(!showPass)} />
              </Field>
              <div className="flex items-center justify-between gap-3 -mt-1">
                <label className="flex items-center gap-1 cursor-pointer text-sm font-medium">
                  <span className="cb"><input type="checkbox" id="siRemember" defaultChecked /><span className="box"><Icon name="check" /></span></span>Remember me
                </label>
                <Button variant="text" onClick={forgot}>Forgot password?</Button>
              </div>
              <button type="submit" className="btn btn-lg v-filled sl spring w-full mt-2" disabled={busy} aria-busy={busy || undefined}>
                {busy ? <><SubmitLoader /><span>{signup ? 'Creating account…' : 'Signing in…'}</span></> : <><Icon name="login" /><span>{signup ? 'Create account' : 'Sign in'}</span></>}
              </button>
            </form>

            <div className="flex items-center gap-4 my-6 text-sm text-on-surface-variant" role="separator" aria-label="or"><span className="h-px flex-1 bg-outline-variant" />or<span className="h-px flex-1 bg-outline-variant" /></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Button size="md" variant="outlined" className="w-full" onClick={() => snack('Single sign-on isn\'t connected in this template')}><span className="headline text-xl" aria-hidden="true">G</span>Google</Button>
              <Button size="md" variant="outlined" className="w-full" icon="phone_iphone" onClick={() => snack('Single sign-on isn\'t connected in this template')}>Apple</Button>
            </div>
            <p className="text-center text-sm text-on-surface-variant mt-8">
              <span>{signup ? 'Already have an account?' : 'New to Bloom?'}</span>{' '}
              <Button size="xs" variant="text" onClick={toggleMode}>{signup ? 'Sign in' : 'Create an account'}</Button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

/** Shell-less sign-in / sign-up page. It brings its own snackbar (the app shell's isn't mounted here). */
export default function SignIn() {
  return <SnackbarProvider><SignInPage /></SnackbarProvider>;
}
