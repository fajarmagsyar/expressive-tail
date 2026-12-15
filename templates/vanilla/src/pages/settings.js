import { morph, wavyLinear, setTheme, loadingIndicator, shapePath } from 'expressivetail';
import { $, $$, esc, hydrate, pageHeader, snack, selectTab, leave, announce } from '../lib/ui.js';
import './settings.css';

export const title = 'Settings';

const TABS = [
  { key: 'profile', label: 'Profile', icon: 'person' },
  { key: 'notifications', label: 'Notifications', icon: 'notifications' },
  { key: 'appearance', label: 'Appearance', icon: 'palette' },
  { key: 'security', label: 'Security', icon: 'shield' },
  { key: 'billing', label: 'Billing', icon: 'credit_card' },
];
const AV_SHAPES = ['sunny', 'cookie9', 'flower8', 'clover4', 'pentagon', 'squircle', 'softBurst', 'gem'];

/** Switch markup with a visible label + description wired by id. */
const switchRow = (id, label, desc, checked) => `
  <div class="flex items-center gap-4 px-4 py-3.5 bg-surface-container-lowest">
    <div class="flex-1 min-w-0"><div class="font-semibold" id="${id}-l">${label}</div><div class="text-sm text-on-surface-variant" id="${id}-d">${desc}</div></div>
    <label class="sw"><input type="checkbox" role="switch" id="${id}" ${checked ? 'checked' : ''} aria-labelledby="${id}-l" aria-describedby="${id}-d" /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label>
  </div>`;

const pwField = (id, label, auto) => `
  <div class="relative">
    <label class="tf filled"><input id="${id}" type="password" placeholder=" " autocomplete="${auto}" class="pr-14!" /><span>${label}</span></label>
    <button type="button" class="ibtn v-standard sl spring absolute right-2 top-2" data-show="${id}" aria-label="Show ${label.toLowerCase()}" aria-pressed="false"><span class="ms" aria-hidden="true">visibility</span></button>
  </div>`;

const panels = {
  profile: () => `
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-4">
      <section class="card bg-surface-container-low p-7 flex flex-col items-center text-center" aria-labelledby="avTitle">
        <h2 id="avTitle" class="headline text-xl self-start">Avatar</h2>
        <svg viewBox="0 0 48 48" class="w-36 h-36 mt-4" role="img" aria-label="Your avatar"><g class="spin-slow"><path id="avPath" fill="var(--md-tertiary-container)"/></g><text x="24" y="29.5" text-anchor="middle" font-size="14" font-weight="800" fill="var(--md-on-tertiary-container)" id="avText">RA</text></svg>
        <p class="text-sm text-on-surface-variant mt-4 mb-3" id="shapeLbl">Pick a shape. It shows next to your name everywhere.</p>
        <div role="radiogroup" aria-labelledby="shapeLbl" class="grid grid-cols-4 gap-2" id="shapePicker">
          ${AV_SHAPES.map((s, i) => `<button type="button" role="radio" class="shape-opt" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-s="${s}" aria-label="${s.replace(/(\d+)/, ' $1').replace(/([A-Z])/g, ' $1').toLowerCase()}"><svg viewBox="0 0 48 48" class="w-8 h-8" aria-hidden="true"><path d="${shapePath(s)}" fill="var(--md-primary)"/></svg></button>`).join('')}
        </div>
      </section>
      <section class="card bg-surface-container-low p-7" aria-labelledby="pfTitle">
        <h2 id="pfTitle" class="headline text-xl mb-5">Personal details</h2>
        <form id="profileForm" class="grid sm:grid-cols-2 gap-4" novalidate>
          <label class="tf filled"><input id="pfName" placeholder=" " value="Rae Andersen" autocomplete="name" required aria-describedby="pfName-h" /><span>Full name</span></label>
          <label class="tf filled has-icon"><span class="ms tf-icon" aria-hidden="true">mail</span><input id="pfEmail" type="email" placeholder=" " value="rae@bloom.store" autocomplete="email" required aria-describedby="pfEmail-h" /><span>Email</span></label>
          <p id="pfName-h" class="tf-help -mt-3 sm:col-start-1"></p><p id="pfEmail-h" class="tf-help -mt-3"></p>
          <label class="tf filled"><select id="pfRole"><option>Owner</option><option>Admin</option><option>Staff</option></select><span>Role</span><span class="ms tf-trail" aria-hidden="true">expand_more</span></label>
          <label class="tf filled"><select id="pfTz"><option>Europe/Copenhagen (UTC+1)</option><option>America/New_York (UTC−5)</option><option>Asia/Tokyo (UTC+9)</option></select><span>Time zone</span><span class="ms tf-trail" aria-hidden="true">expand_more</span></label>
          <label class="tf filled sm:col-span-2"><textarea id="pfBio" placeholder=" " rows="3" maxlength="160" aria-describedby="pfBio-h">Running Bloom Store since 2019. Plants, lamps and good coffee.</textarea><span>Bio</span></label>
          <p id="pfBio-h" class="tf-help -mt-3 sm:col-span-2 text-right" aria-live="polite"></p>
          <div class="sm:col-span-2 flex flex-wrap justify-end gap-2 pt-2">
            <button type="reset" class="btn btn-sm v-text sl spring">Reset</button>
            <button type="submit" class="btn btn-md v-filled sl spring" id="pfSave"><span class="ms" aria-hidden="true">save</span><span>Save changes</span></button>
          </div>
        </form>
      </section>
    </div>`,

  notifications: () => `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      ${[
        ['Orders', 'shopping_bag', [['nNew', 'New orders', 'Get notified the moment an order comes in.', true], ['nRefund', 'Refund requests', 'When a customer asks for money back.', true], ['nShip', 'Shipping exceptions', 'Delays, failed deliveries and returns.', true]]],
        ['Products', 'inventory_2', [['nStock', 'Low stock', 'When a product drops below 25% of its usual stock.', true], ['nReview', 'New reviews', 'A daily digest of what customers are saying.', false]]],
        ['Team', 'group', [['nMention', 'Mentions', 'When someone @mentions you in a note or chat.', true], ['nJoin', 'New members', 'When someone accepts an invite.', false]]],
        ['Marketing', 'campaign', [['nNews', 'Product news', 'Occasional emails about new features.', false], ['nTips', 'Tips & guides', 'Short guides to grow your store.', false]]],
      ].map(([g, icon, rows]) => `
        <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="ng-${g}">
          <div class="flex items-center gap-3 mb-4"><span class="w-10 h-10 grid place-items-center rounded-sm bg-secondary-container text-on-secondary-container" aria-hidden="true"><span class="ms">${icon}</span></span><h2 id="ng-${g}" class="headline text-xl">${g}</h2></div>
          <div class="xlist">${rows.map(r => switchRow(...r)).join('')}</div>
        </section>`).join('')}
    </div>`,

  appearance: () => `
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
      <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="thTitle">
        <h2 id="thTitle" class="headline text-xl">Theme</h2>
        <p class="text-sm text-on-surface-variant mt-1 mb-5">Bloom adapts every color role for light and dark.</p>
        <fieldset class="grid sm:grid-cols-3 gap-3" id="themeSet"><legend class="sr-only">Theme</legend>
          ${[['light', 'Light', 'light_mode'], ['dark', 'Dark', 'dark_mode'], ['system', 'System', 'contrast']].map(([v, l, ic]) => `
            <label class="rcard p-4">
              <input type="radio" name="theme" value="${v}" />
              <span class="rcheck" aria-hidden="true"><span class="ms">check</span></span>
              <span class="block rounded-md overflow-hidden h-24 relative ${v === 'dark' ? 'dark' : 'et-light'}" style="background:var(--md-surface)" aria-hidden="true">
                ${v === 'system' ? `<span class="absolute inset-0 dark" style="background:var(--md-surface);clip-path:polygon(100% 0,100% 100%,0 100%)"></span>` : ''}
                <span class="absolute left-3 top-3 w-12 h-12 rounded-full" style="background:var(--md-primary-container)"></span>
                <span class="absolute left-3 right-3 bottom-3 h-3 rounded-full" style="background:var(--md-primary)"></span>
                <span class="absolute right-3 top-4 w-10 h-2.5 rounded-full" style="background:var(--md-tertiary)"></span>
              </span>
              <span class="flex items-center gap-2 mt-3 font-semibold"><span class="ms" aria-hidden="true">${ic}</span>${l}</span>
            </label>`).join('')}
        </fieldset>
      </section>
      <section class="card bg-surface-container-low p-6 sm:p-7 flex flex-col gap-5" aria-labelledby="mtTitle">
        <h2 id="mtTitle" class="headline text-xl">Motion & density</h2>
        <div class="xlist">${switchRow('reduceMotion', 'Reduce motion', 'Turn springs and spinning shapes into instant changes.', false)}</div>
        <div>
          <div class="label-caps mb-2" id="denLbl">Density</div>
          <div class="cgroup" data-single role="group" aria-labelledby="denLbl" id="density">
            <button type="button" class="sl spring" aria-pressed="true" data-d="comfortable"><span class="ms sel" aria-hidden="true">check</span>Comfortable</button>
            <button type="button" class="sl spring" aria-pressed="false" data-d="compact">Compact</button>
          </div>
          <div class="density-demo xlist mt-4" data-density="comfortable" aria-label="Density preview">
            ${['Mira Okafor', 'Jonas Becker', 'Sana Iqbal'].map((n, i) => `<div class="dd-row flex items-center gap-3 px-4 py-3 bg-surface-container-lowest text-sm"><span class="w-2.5 h-2.5 rounded-full ${['bg-primary', 'bg-tertiary', 'bg-secondary'][i]}" aria-hidden="true"></span><span class="flex-1 font-medium">${n}</span><span class="text-on-surface-variant">#1048${i}</span></div>`).join('')}
          </div>
        </div>
      </section>
    </div>`,

  security: () => `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="pwTitle">
        <h2 id="pwTitle" class="headline text-xl mb-5">Change password</h2>
        <form id="pwForm" class="flex flex-col gap-4" novalidate>
          <input type="text" autocomplete="username" value="rae@bloom.store" class="sr-only" tabindex="-1" aria-hidden="true" />
          ${pwField('pwCur', 'Current password', 'current-password')}
          ${pwField('pwNew', 'New password', 'new-password')}
          <div>
            <svg id="pwMeter" class="w-full h-4 block" role="meter" aria-label="Password strength" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"></svg>
            <div class="flex flex-wrap justify-between gap-x-3 text-xs mt-1.5"><span id="pwStrength" class="font-semibold text-on-surface-variant" aria-live="polite">Enter a new password</span><span class="text-on-surface-variant">12+ characters, mix it up</span></div>
          </div>
          ${pwField('pwConf', 'Confirm new password', 'new-password')}
          <p id="pwErr" class="tf-help err -mt-2" aria-live="polite"></p>
          <div class="flex justify-end"><button class="btn btn-md v-filled sl spring" type="submit"><span class="ms" aria-hidden="true">lock_reset</span>Update password</button></div>
        </form>
      </section>
      <div class="flex flex-col gap-4">
        <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="tfaTitle">
          <h2 id="tfaTitle" class="headline text-xl mb-4">Two-factor authentication</h2>
          <div class="xlist">${switchRow('tfa', 'Authenticator app', 'Require a 6-digit code when signing in on a new device.', true)}${switchRow('tfaSms', 'SMS backup', 'Text a code to •••• 4417 if the app isn’t available.', false)}</div>
        </section>
        <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="sesTitle">
          <div class="flex items-center justify-between gap-3 mb-4"><h2 id="sesTitle" class="headline text-xl">Active sessions</h2><button class="btn btn-xs v-text sl spring" id="sesAll">Sign out others</button></div>
          <ul class="xlist" id="sessions">
            ${[['laptop_mac', 'MacBook Pro · Chrome', 'Copenhagen · now', true], ['phone_iphone', 'iPhone 15 · Safari', 'Copenhagen · 2 h ago', false], ['desktop_windows', 'Windows PC · Edge', 'Berlin · 3 days ago', false]].map(([ic, d, w, me]) => `
              <li class="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest" data-me="${me}">
                <span class="ms w-10 h-10 grid place-items-center rounded-full bg-secondary-container text-on-secondary-container flex-none" aria-hidden="true">${ic}</span>
                <div class="flex-1 min-w-0"><div class="font-semibold truncate">${d}</div><div class="text-xs text-on-surface-variant">${w}</div></div>
                ${me ? '<span class="pill ok">This device</span>' : `<button class="btn btn-xs v-tonal sl spring flex-none" data-signout aria-label="Sign out ${d}">Sign out</button>`}
              </li>`).join('')}
          </ul>
        </section>
      </div>
    </div>`,

  billing: () => `
    <div class="grid grid-cols-1 gap-4">
      <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="planTitle">
        <div class="flex flex-wrap items-baseline justify-between gap-2 mb-5"><h2 id="planTitle" class="headline text-xl">Plan</h2><span class="text-sm text-on-surface-variant">Billed monthly · cancel anytime</span></div>
        <fieldset class="grid md:grid-cols-3 gap-3" id="plans"><legend class="sr-only">Choose a plan</legend>
          ${[['starter', 'Starter', 19, 'For new shops finding their bloom.', ['1 staff seat', '500 orders / mo', 'Email support'], 'cookie6'], ['growth', 'Growth', 49, 'Most popular for growing stores.', ['5 staff seats', 'Unlimited orders', 'Live chat support', 'Scheduled reports'], 'flower8'], ['scale', 'Scale', 129, 'For teams shipping worldwide.', ['Unlimited seats', 'Multi-currency', 'Priority support', 'API access'], 'burst12']].map(([v, n, p, d, feats, sh]) => `
            <label class="rcard p-6">
              <input type="radio" name="plan" value="${v}" ${v === 'growth' ? 'checked' : ''} />
              <span class="rcheck" aria-hidden="true"><span class="ms">check</span></span>
              <svg viewBox="0 0 48 48" class="w-12 h-12" aria-hidden="true"><path d="${shapePath(sh)}" fill="var(--md-primary)"/></svg>
              <span class="block headline text-xl mt-4">${n}${v === 'growth' ? ' <span class="pill warn align-middle ml-1 text-xs">Popular</span>' : ''}</span>
              <span class="block mt-1"><span class="display text-[44px]">$${p}</span><span class="text-sm opacity-75"> / month</span></span>
              <span class="block text-sm opacity-80 mt-1">${d}</span>
              <span class="flex flex-col gap-1.5 mt-4 text-sm">${feats.map(f => `<span class="flex items-center gap-2"><span class="ms text-[18px] text-primary" aria-hidden="true">check_circle</span>${f}</span>`).join('')}</span>
            </label>`).join('')}
        </fieldset>
      </section>
      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4">
        <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="pmTitle">
          <h2 id="pmTitle" class="headline text-xl mb-5">Payment method</h2>
          <div class="relative overflow-hidden rounded-xl bg-tertiary text-on-tertiary p-6 aspect-[1.6] max-w-[360px] flex flex-col justify-between">
            <svg viewBox="0 0 48 48" class="absolute -right-10 -top-10 w-44 h-44 opacity-30 spin-slow" aria-hidden="true"><path d="${shapePath('cookie12')}" fill="var(--md-on-tertiary)"/></svg>
            <div class="flex justify-between items-start relative"><span class="ms filled text-[32px]" aria-hidden="true">contactless</span><span class="font-semibold">VISA</span></div>
            <div class="relative"><div class="text-lg sm:text-xl tracking-[0.16em] sm:tracking-[0.2em] font-semibold whitespace-nowrap" aria-label="Card ending in 4242">•••• •••• •••• 4242</div><div class="flex justify-between text-sm opacity-85 mt-2"><span>Rae Andersen</span><span aria-label="Expires 08/28">08/28</span></div></div>
          </div>
          <div class="flex gap-2 mt-5"><button class="btn btn-sm v-tonal sl spring" data-snack="Card editor would open here"><span class="ms" aria-hidden="true">edit</span>Update card</button><button class="btn btn-sm v-text sl spring" data-snack="Add a backup payment method">Add backup</button></div>
        </section>
        <section class="card bg-surface-container-low p-6 sm:p-7" aria-labelledby="invTitle">
          <h2 id="invTitle" class="headline text-xl mb-5">Invoices</h2>
          <ul class="xlist">
            ${[['Dec 1, 2026', 49, 'INV-2026-012'], ['Nov 1, 2026', 49, 'INV-2026-011'], ['Oct 1, 2026', 49, 'INV-2026-010'], ['Sep 1, 2026', 19, 'INV-2026-009']].map(([d, a, id]) => `
              <li class="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">
                <span class="ms w-10 h-10 grid place-items-center rounded-sm bg-primary-container text-on-primary-container flex-none" aria-hidden="true">receipt</span>
                <div class="flex-1 min-w-0"><div class="font-semibold">${d}</div><div class="text-xs text-on-surface-variant truncate">${id}</div></div>
                <span class="pill ok hidden sm:inline-flex">Paid</span>
                <span class="font-bold tabular-nums w-14 text-right">$${a}.00</span>
                <button class="ibtn v-standard sl spring" aria-label="Download ${id} PDF" data-tip="Download PDF" data-snack="Downloading ${id}.pdf"><span class="ms" aria-hidden="true">download</span></button>
              </li>`).join('')}
          </ul>
        </section>
      </div>
    </div>`,
};

export default function render(main, ctx) {
  const initial = TABS.some(t => t.key === ctx.query.get('tab')) ? ctx.query.get('tab') : 'profile';
  main.innerHTML = `
  <div class="grid grid-cols-1 gap-4">
    ${pageHeader({ title: 'Settings', sub: 'Your profile, notifications, appearance and billing.' })}
    <div role="tablist" aria-label="Settings sections" class="tabs pill">
      ${TABS.map(t => `<button role="tab" id="tab-${t.key}" aria-controls="panel-${t.key}" aria-selected="false" tabindex="-1" class="tab sl" data-key="${t.key}"><span class="ms" aria-hidden="true">${t.icon}</span><span class="hidden sm:inline">${t.label}</span><span class="sm:hidden sr-only">${t.label}</span></button>`).join('')}
    </div>
    ${TABS.map(t => `<div role="tabpanel" id="panel-${t.key}" aria-labelledby="tab-${t.key}" tabindex="0" hidden class="outline-none">${panels[t.key]()}</div>`).join('')}
  </div>`;
  hydrate(main, ctx);
  const q = s => $(s, main);

  selectTab(q('#tab-' + initial));
  main.addEventListener('tabchange', e => {
    history.replaceState(null, '', '#/settings?tab=' + e.detail.dataset.key);
    const p = q('#panel-' + e.detail.dataset.key);
    p.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: getComputedStyle(document.documentElement).getPropertyValue('--sp') });
  });

  /* ── profile ── */
  const av = morph(q('#avPath'), { shape: 'sunny', r: 24 });
  ctx.cleanup(() => av.destroy());
  const picker = q('#shapePicker');
  const pick = btn => {
    $$('[role="radio"]', picker).forEach(b => { const on = b === btn; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    av.to(btn.dataset.s);
  };
  picker.addEventListener('click', e => { const b = e.target.closest('[role="radio"]'); if (b) pick(b); });
  picker.addEventListener('keydown', e => {
    const list = $$('[role="radio"]', picker), i = list.indexOf(document.activeElement);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step === undefined || i < 0) return;
    e.preventDefault();
    const n = list[(i + step + list.length) % list.length]; n.focus(); pick(n);
  });
  const name = q('#pfName');
  name.addEventListener('input', () => { q('#avText').textContent = name.value.trim().split(/\s+/).map(p => p[0] || '').join('').slice(0, 2).toUpperCase() || '?'; });
  const bio = q('#pfBio'), bioH = q('#pfBio-h');
  const syncBio = () => (bioH.textContent = `${bio.value.length} / 160`);
  bio.addEventListener('input', syncBio); syncBio();
  const fieldErr = (input, msg) => { input.setAttribute('aria-invalid', !!msg); input.closest('.tf').classList.toggle('tf-error', !!msg); q('#' + input.id + '-h').textContent = msg; q('#' + input.id + '-h').classList.toggle('err', !!msg); };
  q('#profileForm').addEventListener('reset', () => setTimeout(() => { syncBio(); fieldErr(name, ''); fieldErr(q('#pfEmail'), ''); name.dispatchEvent(new Event('input')); }));
  let stopL = null;
  q('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = q('#pfEmail');
    fieldErr(name, name.value.trim() ? '' : 'Name can’t be empty.');
    fieldErr(email, /^\S+@\S+\.\S+$/.test(email.value) ? '' : 'Enter a valid email address.');
    const bad = [name, email].find(i => i.getAttribute('aria-invalid') === 'true');
    if (bad) { bad.focus(); return; }
    const btn = q('#pfSave'), old = btn.innerHTML;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = '<svg viewBox="0 0 48 48" class="w-7 h-7" aria-hidden="true"><path fill="currentColor"/></svg><span>Saving…</span>';
    stopL = loadingIndicator(btn.querySelector('path'));
    const t = setTimeout(() => { stopL(); stopL = null; btn.innerHTML = old; btn.disabled = false; btn.removeAttribute('aria-busy'); snack('Profile saved'); }, 1100);
    ctx.cleanup(() => clearTimeout(t));
  });
  ctx.cleanup(() => stopL && stopL());

  /* ── notifications ── */
  q('#panel-notifications').addEventListener('change', e => {
    if (e.target.type !== 'checkbox') return;
    const label = q('#' + e.target.id + '-l').textContent;
    snack(`${label} notifications ${e.target.checked ? 'on' : 'off'}`);
  });

  /* ── appearance ── */
  const root = document.documentElement;
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const syncShellThemeBtn = () => {
    const b = document.getElementById('themeBtn'); if (!b) return;
    const dark = root.classList.contains('dark');
    b.firstElementChild.textContent = dark ? 'light_mode' : 'dark_mode';
    b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  let stored = null; try { stored = localStorage.getItem('et-theme'); } catch {}
  q(`#themeSet input[value="${stored || 'system'}"]`).checked = true;
  const onSystem = () => { if (q('#themeSet input[value="system"]').checked) { root.classList.toggle('dark', mq.matches); syncShellThemeBtn(); } };
  mq.addEventListener('change', onSystem);
  ctx.cleanup(() => mq.removeEventListener('change', onSystem));
  q('#themeSet').addEventListener('change', e => {
    const v = e.target.value;
    if (v === 'system') { try { localStorage.removeItem('et-theme'); } catch {} root.classList.toggle('dark', mq.matches); }
    else setTheme(v === 'dark');
    syncShellThemeBtn();
    announce(`Theme: ${v}`);
  });
  const rm = q('#reduceMotion');
  try { rm.checked = localStorage.getItem('et-reduce-motion') === '1' || root.classList.contains('reduce-motion'); } catch {}
  rm.addEventListener('change', () => {
    root.classList.toggle('reduce-motion', rm.checked);
    try { localStorage.setItem('et-reduce-motion', rm.checked ? '1' : '0'); } catch {}
    snack(rm.checked ? 'Motion reduced' : 'Springs are back');
  });
  q('#density').addEventListener('select', e => { q('.density-demo').dataset.density = e.detail.dataset.d; });

  /* ── security ── */
  main.addEventListener('click', e => {
    const b = e.target.closest('[data-show]'); if (!b) return;
    const inp = q('#' + b.dataset.show), on = inp.type === 'password';
    inp.type = on ? 'text' : 'password';
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(on ? 'Show' : 'Hide', on ? 'Hide' : 'Show'));
    b.firstElementChild.textContent = on ? 'visibility_off' : 'visibility';
  });
  const meter = wavyLinear(q('#pwMeter'), { value: 0, color: 'var(--md-error)' });
  ctx.cleanup(() => meter.destroy());
  const LEVELS = [['Enter a new password', 'var(--md-outline)'], ['Weak', 'var(--md-error)'], ['Okay', 'var(--md-tertiary)'], ['Good', 'var(--md-secondary)'], ['Strong', 'var(--md-primary)']];
  const strength = v => {
    if (!v) return 0;
    const score = (v.length >= 8) + (v.length >= 12) + (/[A-Z]/.test(v) && /[a-z]/.test(v)) + /\d/.test(v) + /[^\w\s]/.test(v);
    return Math.min(4, Math.max(1, Math.ceil((score * 4) / 5)));
  };
  q('#pwNew').addEventListener('input', e => {
    const s = strength(e.target.value);
    meter.set(s / 4);
    q('#pwMeter').firstChild && q('#pwMeter').firstChild.setAttribute('stroke', LEVELS[s][1]);
    q('#pwMeter').setAttribute('aria-valuenow', s);
    q('#pwMeter').setAttribute('aria-valuetext', LEVELS[s][0]);
    const st = q('#pwStrength'); st.textContent = s ? `Strength: ${LEVELS[s][0]}` : LEVELS[0][0]; st.style.color = s ? LEVELS[s][1] : '';
  });
  q('#pwForm').addEventListener('submit', e => {
    e.preventDefault();
    const cur = q('#pwCur').value, nw = q('#pwNew').value, cf = q('#pwConf').value;
    const err = !cur ? 'Enter your current password.' : strength(nw) < 3 ? 'Choose a stronger new password.' : nw !== cf ? 'The new passwords don’t match.' : '';
    q('#pwErr').textContent = err;
    if (err) { (!cur ? q('#pwCur') : nw !== cf && strength(nw) >= 3 ? q('#pwConf') : q('#pwNew')).focus(); return; }
    e.target.reset(); meter.set(0); q('#pwStrength').textContent = LEVELS[0][0]; q('#pwStrength').style.color = '';
    snack('Password updated');
  });
  q('#panel-security').addEventListener('change', e => { if (e.target.id === 'tfa' || e.target.id === 'tfaSms') snack(`${q('#' + e.target.id + '-l').textContent} ${e.target.checked ? 'enabled' : 'disabled'}`); });
  const signOut = async li => { await leave(li); };
  q('#sessions').addEventListener('click', e => {
    const b = e.target.closest('[data-signout]'); if (!b) return;
    const li = b.closest('li'), label = li.querySelector('.font-semibold').textContent;
    signOut(li).then(() => { snack(`Signed out ${label}`); q('#sesAll').focus(); });
  });
  q('#sesAll').addEventListener('click', () => {
    const others = $$('#sessions li[data-me="false"]', main);
    if (!others.length) { snack('No other sessions'); return; }
    Promise.all(others.map(signOut)).then(() => snack(`Signed out ${others.length} other session${others.length > 1 ? 's' : ''}`));
  });

  /* ── billing ── */
  q('#plans').addEventListener('change', e => {
    const card = e.target.closest('.rcard');
    snack(`Switched to ${esc(card.querySelector('.headline').firstChild.textContent.trim())} plan`);
  });
}
