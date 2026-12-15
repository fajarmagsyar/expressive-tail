import { morph, loadingIndicator } from 'expressivetail';
import { $, $$, hydrate, snack } from '../lib/ui.js';

export const title = 'Sign in';

const SETS = [['flower8', 'cookie12', 'sunny'], ['clover4', 'cookie9', 'gem'], ['burst12', 'pentagon', 'cookie6'], ['softBurst', 'clover8', 'pill']];
const GEO = [{ cx: 250, cy: 200, r: 170 }, { cx: 110, cy: 360, r: 92 }, { cx: 380, cy: 420, r: 56 }];

const field = ({ id, label, type = 'text', auto, extra = '' }) => `
  <div>
    <label class="tf filled relative">
      <input id="${id}" name="${id}" type="${type}" placeholder=" " autocomplete="${auto}" aria-describedby="${id}-err" ${extra} />
      <span>${label}</span>
    </label>
    <p id="${id}-err" class="text-error text-sm mt-1.5 px-4 min-h-0" aria-live="polite"></p>
  </div>`;

export default function render(main, ctx) {
  main.innerHTML = `
  <div class="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-surface">
    <!-- brand panel -->
    <section class="hidden lg:flex flex-col justify-between m-3 p-12 rounded-2xl bg-primary-container text-on-primary-container relative overflow-hidden" aria-hidden="true">
      <div class="flex items-center gap-3 relative z-10">
        <svg viewBox="0 0 48 48" class="w-12 h-12"><path data-shape="cookie9" fill="var(--md-primary)"/></svg>
        <span class="headline text-2xl">Bloom Admin</span>
      </div>
      <svg viewBox="0 0 480 520" class="absolute right-[-40px] top-[5%] w-[58%] max-w-[480px] max-h-[56%] overflow-visible">
        <g class="spin-slow"><path id="si0" fill="var(--md-primary)"/></g>
        <g class="spin-rev"><path id="si1" fill="var(--md-tertiary)"/></g>
        <g class="spin-slow"><path id="si2" fill="var(--md-on-primary-container)"/></g>
      </svg>
      <div class="relative z-10 max-w-md">
        <p class="display text-[clamp(48px,5vw,80px)]">Run your store with a little bloom.</p>
        <p class="mt-5 text-lg opacity-80">Orders, products, customers and your team, all in one expressive place.</p>
      </div>
    </section>

    <!-- form -->
    <section class="flex flex-col items-center justify-center px-5 py-10 sm:px-10">
      <div class="lg:hidden flex items-center gap-3 mb-8 self-start sm:self-center">
        <svg viewBox="0 0 48 48" class="w-11 h-11" aria-hidden="true"><path data-shape="cookie9" fill="var(--md-primary)"/></svg>
        <span class="headline text-2xl">Bloom Admin</span>
      </div>
      <div class="w-full max-w-[440px]">
        <h1 class="display text-[clamp(40px,6vw,60px)]" tabindex="-1" data-page-title id="siTitle">Welcome back.</h1>
        <p class="text-on-surface-variant mt-3" id="siSub">Sign in to keep things blooming.</p>

        <form id="siForm" class="mt-8 flex flex-col gap-3" novalidate aria-labelledby="siTitle">
          <div id="nameWrap" class="grid transition-[grid-template-rows,opacity] duration-(--sd) ease-spring opacity-0" style="grid-template-rows:0fr" inert>
            <div class="min-h-0 overflow-hidden">${field({ id: 'siName', label: 'Full name', auto: 'name' })}</div>
          </div>
          ${field({ id: 'siEmail', label: 'Email', type: 'email', auto: 'email', extra: 'required' })}
          <div>
            <label class="tf filled relative">
              <input id="siPass" name="siPass" type="password" placeholder=" " autocomplete="current-password" aria-describedby="siPass-err" required class="pr-14!" />
              <span>Password</span>
            </label>
            <p id="siPass-err" class="text-error text-sm mt-1.5 px-4" aria-live="polite"></p>
          </div>
          <div class="flex items-center justify-between gap-3 -mt-1">
            <label class="flex items-center gap-1 cursor-pointer text-sm font-medium">
              <span class="cb"><input type="checkbox" id="siRemember" checked /><span class="box"><span class="ms" aria-hidden="true">check</span></span></span>Remember me
            </label>
            <button type="button" class="btn btn-sm v-text sl spring" id="siForgot">Forgot password?</button>
          </div>
          <button type="submit" id="siSubmit" class="btn btn-lg v-filled sl spring w-full mt-2"><span class="ms" aria-hidden="true">login</span><span id="siSubmitLab">Sign in</span></button>
        </form>

        <div class="flex items-center gap-4 my-6 text-sm text-on-surface-variant" role="separator" aria-label="or"><span class="h-px flex-1 bg-outline-variant"></span>or<span class="h-px flex-1 bg-outline-variant"></span></div>
        <div class="grid sm:grid-cols-2 gap-3">
          <button type="button" class="btn btn-md v-outlined sl spring w-full" data-snack="Single sign-on isn't connected in this template"><span class="headline text-xl" aria-hidden="true">G</span>Google</button>
          <button type="button" class="btn btn-md v-outlined sl spring w-full" data-snack="Single sign-on isn't connected in this template"><span class="ms" aria-hidden="true">phone_iphone</span>Apple</button>
        </div>
        <p class="text-center text-sm text-on-surface-variant mt-8"><span id="siSwitchLead">New to Bloom?</span> <button type="button" id="siSwitch" class="btn btn-xs v-text sl spring">Create an account</button></p>
      </div>
    </section>
  </div>`;
  hydrate(main, ctx);

  /* brand shapes */
  const ms = GEO.map((g, i) => morph($('#si' + i, main), { ...g, shape: SETS[0][i] }));
  let k = 0;
  const t = setInterval(() => { k = (k + 1) % SETS.length; ms.forEach((m, i) => setTimeout(() => m.to(SETS[k][i]), i * 100)); }, 3600);
  ctx.cleanup(() => { clearInterval(t); ms.forEach(m => m.destroy()); });

  /* show / hide password (button sits inside the field) */
  const pass = $('#siPass', main);
  const passLabel = pass.closest('.tf');
  const show = document.createElement('button');
  show.type = 'button';
  show.className = 'ibtn v-standard sl spring absolute right-2 top-2 z-10';
  show.setAttribute('aria-label', 'Show password');
  show.setAttribute('aria-pressed', 'false');
  show.innerHTML = '<span class="ms" aria-hidden="true">visibility</span>';
  passLabel.after(show);
  passLabel.parentElement.classList.add('relative');
  show.addEventListener('click', () => {
    const on = pass.type === 'password';
    pass.type = on ? 'text' : 'password';
    show.setAttribute('aria-pressed', on);
    show.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
    show.firstElementChild.textContent = on ? 'visibility_off' : 'visibility';
  });

  /* sign in ↔ sign up */
  let signup = false;
  const nameWrap = $('#nameWrap', main);
  $('#siSwitch', main).addEventListener('click', () => {
    signup = !signup;
    nameWrap.style.gridTemplateRows = signup ? '1fr' : '0fr';
    nameWrap.classList.toggle('opacity-0', !signup);
    nameWrap.toggleAttribute('inert', !signup);
    $('#siTitle', main).textContent = signup ? 'Create your account.' : 'Welcome back.';
    $('#siSub', main).textContent = signup ? 'It takes less than a minute.' : 'Sign in to keep things blooming.';
    $('#siSubmitLab', main).textContent = signup ? 'Create account' : 'Sign in';
    $('#siSwitchLead', main).textContent = signup ? 'Already have an account?' : 'New to Bloom?';
    $('#siSwitch', main).textContent = signup ? 'Sign in' : 'Create an account';
    pass.autocomplete = signup ? 'new-password' : 'current-password';
    if (signup) setTimeout(() => $('#siName', main).focus(), 80);
    clearErrors();
  });
  $('#siForgot', main).addEventListener('click', () => {
    const email = $('#siEmail', main).value.trim();
    snack(email ? `Reset link sent to ${email}` : 'Enter your email first, then tap “Forgot password?”');
    if (!email) $('#siEmail', main).focus();
  });

  /* validation */
  const setErr = (input, msg) => {
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $('#' + input.id + '-err', main).textContent = msg;
    input.closest('.tf').classList.toggle('tf-error', !!msg);
  };
  const clearErrors = () => $$('input[aria-describedby]', main).forEach(i => setErr(i, ''));
  const validate = input => {
    const v = input.value.trim();
    let msg = '';
    if (input.id === 'siEmail') msg = !v ? 'Enter your email address.' : !/^\S+@\S+\.\S+$/.test(v) ? 'That email doesn’t look right.' : '';
    if (input.id === 'siPass') msg = !v ? 'Enter your password.' : signup && v.length < 8 ? 'Use at least 8 characters.' : '';
    if (input.id === 'siName') msg = signup && !v ? 'Tell us your name.' : '';
    setErr(input, msg);
    return !msg;
  };
  $$('input[aria-describedby]', main).forEach(i => i.addEventListener('blur', () => { if (i.value) validate(i); }));

  const submit = $('#siSubmit', main);
  let stopLoader = null;
  $('#siForm', main).addEventListener('submit', e => {
    e.preventDefault();
    const inputs = [signup && $('#siName', main), $('#siEmail', main), pass].filter(Boolean);
    const results = inputs.map(validate);
    const bad = inputs[results.indexOf(false)];
    if (bad) { bad.focus(); return; }
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.innerHTML = `<svg viewBox="0 0 48 48" class="w-9 h-9" aria-hidden="true"><path fill="currentColor"/></svg><span>${signup ? 'Creating account…' : 'Signing in…'}</span>`;
    stopLoader = loadingIndicator(submit.querySelector('path'));
    const tt = setTimeout(() => { location.hash = '/'; snack(signup ? 'Welcome to Bloom!' : 'Signed in. Welcome back, Rae'); }, 1400);
    ctx.cleanup(() => clearTimeout(tt));
  });
  ctx.cleanup(() => stopLoader && stopLoader());
}
