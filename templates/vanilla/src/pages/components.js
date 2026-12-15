import { SHAPE_NAMES, morph, loadingIndicator, wavyLinear, wavyCircular } from 'expressivetail';
import { $, $$, hydrate, pageHeader, snack, bindMenu, openModal, selectTab, leave, slider, sw, cb, avatar } from '../lib/ui.js';
import { colorRoles, onColors, sections } from '../data/components.js';
import './components.css';

export const title = 'Components';

const ic = (n, cls = '') => `<span class="ms${cls ? ' ' + cls : ''}" aria-hidden="true">${n}</span>`;
const row = (label, body, cls = 'flex flex-wrap items-center gap-3') => `<div><div class="label-caps mb-3">${label}</div><div class="${cls}">${body}</div></div>`;

/* ═════════════ demo markup (also what "Copy HTML" copies) ═════════════ */
const DEMOS = {
  buttons: [
    row('Sizes · XS → XL', `
      <button class="btn btn-xs v-filled sl spring">XSmall</button>
      <button class="btn btn-sm v-filled sl spring">Small</button>
      <button class="btn btn-md v-filled sl spring">${ic('add')}Medium</button>
      <button class="btn btn-lg v-filled sl spring">${ic('send')}Large</button>
      <button class="btn btn-xl v-tertiary sl spring">${ic('bolt', 'filled')}XL</button>`, 'flex flex-wrap items-end gap-3'),
    row('Variants', `
      <button class="btn btn-sm v-filled sl spring">Filled</button>
      <button class="btn btn-sm v-tonal sl spring">Tonal</button>
      <button class="btn btn-sm v-tertiary sl spring">Tertiary</button>
      <button class="btn btn-sm v-elevated sl spring">Elevated</button>
      <button class="btn btn-sm v-outlined sl spring">Outlined</button>
      <button class="btn btn-sm v-text sl spring">Text</button>`),
    row('Toggle · round → square when selected', `
      <button class="btn btn-md v-toggle sl spring" data-toggle aria-pressed="true">${ic('favorite')}Liked</button>
      <button class="btn btn-md v-toggle sl spring" data-toggle aria-pressed="false">${ic('bookmark')}Save</button>`),
    row('Shape & state', `
      <button class="btn btn-md v-filled sq sl spring">${ic('crop_square')}Square</button>
      <button class="btn btn-md v-tonal sl spring" disabled>${ic('block')}Disabled</button>
      <button class="btn btn-sm v-outlined sl spring">Trailing${ic('arrow_forward')}</button>`),
  ].join(''),

  'icon-buttons': [
    row('Widths · narrow / default / wide', `
      <button class="ibtn narrow v-tonal sl spring" aria-label="Star" data-tip="Narrow">${ic('star')}</button>
      <button class="ibtn v-tonal sl spring" aria-label="Heart" data-tip="Default">${ic('favorite')}</button>
      <button class="ibtn wide v-tonal sl spring" aria-label="Pin" data-tip="Wide">${ic('push_pin')}</button>`),
    row('Sizes & variants', `
      <button class="ibtn v-filled sl spring" aria-label="Edit">${ic('edit')}</button>
      <button class="ibtn md v-filled sl spring" aria-label="Edit, medium">${ic('edit')}</button>
      <button class="ibtn md wide v-tertiary sl spring" aria-label="Send">${ic('send')}</button>
      <button class="ibtn md v-outlined sl spring" aria-label="Share">${ic('share')}</button>
      <button class="ibtn md v-standard sl spring" aria-label="More">${ic('more_vert')}</button>`),
    row('Toggle', `
      <button class="ibtn md v-toggle sl spring" data-toggle aria-pressed="false" aria-label="Microphone">${ic('mic')}</button>
      <button class="ibtn md v-toggle sl spring" data-toggle aria-pressed="true" aria-label="Camera">${ic('videocam')}</button>
      <button class="ibtn md v-standard sl spring" data-toggle aria-pressed="false" aria-label="Favourite">${ic('favorite')}</button>`),
  ].join(''),

  groups: [
    row('Standard · the pressed button grows', `
      <div class="sgroup w-full max-w-md" role="group" aria-label="Playback">
        <button class="btn btn-md v-tonal sl spring" aria-label="Previous">${ic('skip_previous')}</button>
        <button class="btn btn-md v-filled sl spring" aria-label="Play">${ic('play_arrow', 'filled')}</button>
        <button class="btn btn-md v-tonal sl spring" aria-label="Next">${ic('skip_next')}</button>
      </div>`, ''),
    row('Connected · single select', `
      <div class="cgroup" data-single role="group" aria-label="Range">
        <button class="sl spring" aria-pressed="false">Day</button>
        <button class="sl spring" aria-pressed="true"><span class="ms sel" aria-hidden="true">check</span>Week</button>
        <button class="sl spring" aria-pressed="false">Month</button>
      </div>
      <div class="cgroup md" data-single role="group" aria-label="View">
        <button class="sl spring" aria-pressed="true" aria-label="Grid view">${ic('grid_view')}</button>
        <button class="sl spring" aria-pressed="false" aria-label="List view">${ic('view_list')}</button>
      </div>`),
    row('Split button', `
      <div class="split md">
        <button class="btn btn-md v-filled lead sl spring">${ic('edit')}Compose</button>
        <button class="btn btn-md v-filled trail sl spring" id="cSplit" aria-label="More compose options">${ic('keyboard_arrow_down')}</button>
      </div>
      <div class="menu" id="cSplitMenu" aria-label="Compose options">
        <button class="sl">${ic('mail')}New email</button>
        <button class="sl">${ic('event')}New event</button>
        <button class="sl">${ic('task_alt')}New task</button>
      </div>`),
  ].join(''),

  fabs: [
    row('Sizes & colors', `
      <button class="fab sl spring" aria-label="Create">${ic('edit')}</button>
      <button class="fab tertiary sl spring" aria-label="Add">${ic('add')}</button>
      <button class="fab lg sl spring" aria-label="Create, large">${ic('edit')}</button>
      <button class="fab ext sl spring">${ic('edit')}<span class="fab-lab">Compose</span></button>`, 'flex flex-wrap items-end gap-4'),
    row('FAB menu', `
      <button class="fab tertiary sl spring" id="cFab" aria-label="Create">${ic('add')}</button>
      <div class="fabmenu" id="cFabMenu" aria-label="Create">
        <button class="fab-item sl" style="--i:2">${ic('photo_camera')}Photo</button>
        <button class="fab-item sl" style="--i:1">${ic('description')}Document</button>
        <button class="fab-item sl" style="--i:0">${ic('event')}Event</button>
      </div>`),
  ].join(''),

  chips: [
    row('Filter', ['Vegan', 'Gluten-free', 'Spicy', 'Under 30 min'].map((t, i) => `<button class="chip sl spring" data-toggle aria-pressed="${i % 3 === 0}"><span class="ms chk" aria-hidden="true">check</span>${t}</button>`).join(''), 'flex flex-wrap gap-2'),
    row('Assist', `
      <button class="chip sl spring">${ic('event', 'text-[18px] mr-2 text-primary')}Add to calendar</button>
      <button class="chip sl spring">${ic('directions', 'text-[18px] mr-2 text-primary')}Directions</button>
      <button class="chip sl spring">${ic('share', 'text-[18px] mr-2 text-primary')}Share</button>`, 'flex flex-wrap gap-2'),
    row('Input · removable', ['Mira Okafor', 'Jonas Becker', 'Sana Iqbal'].map(n => `<span class="chip pl-1! pr-1! gap-2 input-chip">${avatar(n, 'cookie9', 'primary', 'w-6 h-6')}${n}<button class="ibtn w-7! h-7! v-standard sl" aria-label="Remove ${n}" data-remove>${ic('close', 'text-[18px]')}</button></span>`).join(''), 'flex flex-wrap gap-2'),
  ].join(''),

  badges: row('On icons & navigation', `
    <button class="ibtn md v-standard sl spring relative" aria-label="Notifications, 3 unread">${ic('notifications')}<span class="badge" aria-hidden="true">3</span></button>
    <button class="ibtn md v-standard sl spring relative" aria-label="Messages, new">${ic('forum')}<span class="badge dot" aria-hidden="true"></span></button>
    <button class="ibtn md v-standard sl spring relative" aria-label="Inbox, more than 99">${ic('inbox')}<span class="badge" aria-hidden="true">99+</span></button>
    <span class="pill ok">Paid</span><span class="pill warn">Pending</span><span class="pill err">Refunded</span><span class="pill idle">Shipped</span>`),

  selection: [
    row('Switch', `${sw({ checked: true, label: 'Wi-Fi' })}<span class="text-sm">Wi-Fi</span>${sw({ label: 'Bluetooth' })}<span class="text-sm">Bluetooth</span>`),
    row('Checkbox', `
      <label class="flex items-center gap-1 text-sm cursor-pointer">${cb({ checked: true })}Email</label>
      <label class="flex items-center gap-1 text-sm cursor-pointer">${cb({})}SMS</label>
      <label class="flex items-center gap-1 text-sm cursor-pointer">${cb({ attrs: 'data-indeterminate' })}All channels</label>`),
    row('Radio', ['Standard', 'Express', 'Pickup'].map((t, i) => `<label class="flex items-center gap-1 text-sm cursor-pointer"><span class="rb"><input type="radio" name="cShip" ${i === 0 ? 'checked' : ''} /><span class="dot"></span></span>${t}</label>`).join(''), 'flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Shipping'),
  ].join(''),

  sliders: `<div class="grid md:grid-cols-3 gap-8 pt-6">
    ${row('Standard', slider({ value: 40, label: 'Standard slider' }), '')}
    ${row('XL with icon', slider({ value: 70, label: 'Volume', xl: true, icon: 'volume_up' }), '')}
    ${row('Disabled', `<div class="slider" style="--v:.3" aria-disabled="true"><div class="sa"></div><div class="sh"></div><div class="si"></div><input type="range" value="30" disabled aria-label="Disabled slider" /></div>`, '')}
  </div>`,

  fields: `<div class="grid md:grid-cols-2 gap-x-4 gap-y-5">
    <label class="tf filled"><input placeholder=" " value="Ada Lovelace" /><span>Filled</span></label>
    <label class="tf outlined"><input placeholder=" " /><span>Outlined</span></label>
    <label class="tf filled has-icon"><span class="ms tf-icon" aria-hidden="true">mail</span><input type="email" placeholder=" " /><span>Leading icon</span></label>
    <div>
      <label class="tf filled tf-error"><input placeholder=" " value="ada@" aria-invalid="true" aria-describedby="cErrHelp" /><span>Email</span></label>
      <p id="cErrHelp" class="tf-help err">Enter a complete email address.</p>
    </div>
    <label class="tf filled"><textarea placeholder=" " rows="3"></textarea><span>Textarea</span></label>
    <div class="flex flex-col gap-5">
      <label class="tf filled"><select><option>Standard shipping</option><option>Express</option><option>Pickup</option></select><span>Select</span><span class="ms tf-trail" aria-hidden="true">expand_more</span></label>
      <label class="tf outlined has-icon"><span class="ms tf-icon" aria-hidden="true">payments</span><input inputmode="decimal" placeholder=" " value="129.00" /><span>Price</span></label>
    </div>
  </div>`,

  search: `<form role="search" class="search max-w-xl" onsubmit="return false">
      <span class="ms text-on-surface-variant" aria-hidden="true">search</span>
      <input type="search" placeholder="Search components" aria-label="Search components" />
      <button type="button" class="ibtn v-standard sl spring" aria-label="Voice search" data-tip="Voice search">${ic('mic')}</button>
      <svg viewBox="0 0 48 48" class="w-10 h-10 flex-none" aria-hidden="true"><path data-shape="cookie4" fill="var(--md-tertiary-container)"/><text x="24" y="29.5" text-anchor="middle" font-size="15" font-weight="760" fill="var(--md-on-tertiary-container)">ET</text></svg>
    </form>`,

  menus: row('Click or press ↓ on the trigger', `
    <button class="btn btn-sm v-tonal sl spring" id="cMenuBtn">${ic('sort')}Sort by</button>
    <div class="menu" id="cMenu" aria-label="Sort by">
      <button class="sl">${ic('schedule')}Newest first</button>
      <button class="sl">${ic('history')}Oldest first</button>
      <button class="sl">${ic('payments')}Highest amount</button>
      <hr role="separator" />
      <button class="sl">${ic('tune')}Custom…</button>
    </div>
    <button class="ibtn md v-standard sl spring" id="cKebab" aria-label="Row actions">${ic('more_vert')}</button>
    <div class="menu" id="cKebabMenu" aria-label="Row actions">
      <button class="sl">${ic('edit')}Edit</button>
      <button class="sl">${ic('content_copy')}Duplicate</button>
      <button class="sl text-error!">${ic('delete', 'text-error!')}Delete</button>
    </div>`),

  tooltips: [
    row('Plain · hover or keyboard-focus', `
      <button class="btn btn-sm v-tonal sl spring" data-tip="Tooltip on top">Top</button>
      <button class="btn btn-sm v-tonal sl spring" data-tip="Tooltip below" data-tip-pos="bottom">Bottom</button>
      <button class="btn btn-sm v-tonal sl spring" data-tip="Tooltip to the right" data-tip-pos="right-start">Right</button>
      <button class="ibtn md v-standard sl spring" aria-label="Archive" data-tip="Archive">${ic('archive')}</button>
      <button class="ibtn md v-standard sl spring" aria-label="Delete" data-tip="Delete">${ic('delete')}</button>`),
    row('Rich · with title', `
      <button class="btn btn-sm v-outlined sl spring" data-tip-title="Conversion rate" data-tip="Share of sessions that ended with an order. Refunded orders are excluded.">${ic('info')}What’s conversion?</button>
      <button class="ibtn md v-tonal sl spring" aria-label="About springs" data-tip-title="Spring motion" data-tip="Bloom animates shape and position with physical springs, and color with simple fades." data-tip-pos="right-start">${ic('help')}</button>`),
  ].join(''),

  progress: `<div class="grid md:grid-cols-2 gap-8">
    <div class="flex flex-col gap-6">
      <div><div class="flex justify-between text-sm mb-2"><span class="font-semibold" id="cWl1L">Determinate</span><span id="cWl1V" class="tabular-nums text-on-surface-variant">45%</span></div>
        <svg id="cWl1" class="w-full h-4 block" role="progressbar" aria-labelledby="cWl1L" aria-valuemin="0" aria-valuemax="100" aria-valuenow="45"></svg>
        <input type="range" id="cWl1R" min="0" max="100" value="45" class="w-full mt-3 accent-[var(--md-primary)]" aria-label="Set progress" /></div>
      <div><div class="text-sm mb-2 font-semibold" id="cWl2L">Indeterminate</div><svg id="cWl2" class="w-full h-4 block" role="progressbar" aria-labelledby="cWl2L"></svg></div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><svg id="cCw1" viewBox="0 0 48 48" class="w-16 h-16" role="progressbar" aria-label="Circular, 65 percent" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100"></svg><span class="text-xs text-on-surface-variant">Circular</span></div>
      <div class="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><svg id="cCw2" viewBox="0 0 48 48" class="w-16 h-16" role="progressbar" aria-label="Loading"></svg><span class="text-xs text-on-surface-variant">Indeterminate</span></div>
      <div class="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><span class="rounded-full bg-primary-container p-2.5"><svg viewBox="0 0 48 48" class="w-11 h-11" role="status" aria-label="Loading"><path id="cLd1" fill="var(--md-primary)"/></svg></span><span class="text-xs text-on-surface-variant">Contained</span></div>
      <div class="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><svg viewBox="0 0 48 48" class="w-16 h-16" role="status" aria-label="Loading"><path id="cLd2" fill="var(--md-tertiary)"/></svg><span class="text-xs text-on-surface-variant">Loading indicator</span></div>
      <button class="btn btn-sm v-tonal sl spring col-span-full justify-self-start" id="cLdToggle" aria-pressed="true">${ic('pause')}Pause loaders</button>
    </div>
  </div>`,

  dialogs: row('Modal surfaces trap focus; Esc or the scrim closes them', `
    <button class="btn btn-sm v-filled sl spring" id="cOpenDialog">${ic('open_in_new')}Open dialog</button>
    <button class="btn btn-sm v-tonal sl spring" id="cOpenSheet">${ic('right_panel_open')}Open side sheet</button>`),

  snackbar: row('Bottom of the screen, announced politely to screen readers', `
    <button class="btn btn-sm v-tonal sl spring" id="cSnack1">Show snackbar</button>
    <button class="btn btn-sm v-tonal sl spring" id="cSnack2">With action</button>`),

  tabs: `<div class="grid grid-cols-1 gap-6 min-w-0">
    <div>
      <div role="tablist" aria-label="Primary tabs demo" class="tabs overflow-x-auto">
        ${['Overview', 'Activity', 'Settings'].map((t, i) => `<button role="tab" class="tab sl" id="cT1-${i}" aria-controls="cP1-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${ic(['dashboard', 'timeline', 'settings'][i], 'max-sm:hidden!')}${t}</button>`).join('')}
      </div>
      ${['Overview', 'Activity', 'Settings'].map((t, i) => `<div role="tabpanel" id="cP1-${i}" aria-labelledby="cT1-${i}" class="pt-4 text-sm text-on-surface-variant" ${i ? 'hidden' : ''}>${t} panel content. Use ← → to move between tabs.</div>`).join('')}
    </div>
    <div>
      <div role="tablist" aria-label="Pill tabs demo" class="tabs pill">
        ${['All', 'Unread', 'Starred'].map((t, i) => `<button role="tab" class="tab sl" id="cT2-${i}" aria-controls="cP2-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}
      </div>
      ${['All', 'Unread', 'Starred'].map((t, i) => `<div role="tabpanel" id="cP2-${i}" aria-labelledby="cT2-${i}" class="pt-4 text-sm text-on-surface-variant" ${i ? 'hidden' : ''}>${t} messages appear here.</div>`).join('')}
    </div>
  </div>`,

  lists: `<ul class="xlist max-w-xl">
    ${[['Mira Okafor', 'Head of Design', 'cookie9', 'primary'], ['Jonas Becker', 'Frontend Lead', 'flower8', 'tertiary'], ['Sana Iqbal', 'Growth', 'clover4', 'secondary']].map(([n, r, s, t]) => `
      <li class="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">${avatar(n, s, t)}<div class="flex-1 min-w-0"><div class="font-semibold truncate">${n}</div><div class="text-xs text-on-surface-variant">${r}</div></div><button class="ibtn v-standard sl spring" aria-label="Message ${n}" data-tip="Message">${ic('chat_bubble')}</button></li>`).join('')}
    <li class="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest"><span class="ms w-10 h-10 grid place-items-center rounded-full bg-secondary-container text-on-secondary-container" aria-hidden="true">notifications</span><div class="flex-1 font-semibold" id="cLiSw">Notifications</div>${sw({ checked: true, label: 'Notifications' })}</li>
  </ul>`,

  cards: `<div class="grid sm:grid-cols-3 gap-3">
    <article class="rounded-xl bg-surface-container-highest p-3 flex flex-col">
      <svg viewBox="0 0 1 1" class="w-36 h-36 mx-auto" aria-hidden="true"><g clip-path="url(#clip-cookie12)"><rect width="1" height="1" fill="var(--md-tertiary-container)"/><circle cx=".7" cy=".3" r=".3" fill="var(--md-tertiary)"/><rect y=".62" width="1" height=".4" fill="var(--md-primary)"/></g></svg>
      <h3 class="headline text-lg px-2 pt-3">Filled</h3><p class="text-sm text-on-surface-variant px-2">Shape-masked media.</p>
      <button class="btn btn-sm v-filled sl spring mt-3 self-start">Action</button>
    </article>
    <article class="rounded-xl bg-surface-container-low p-5 flex flex-col shadow-[0_1px_3px_rgb(0_0_0/.18),0_1px_1px_rgb(0_0_0/.06)]">
      <svg viewBox="0 0 48 48" class="w-14 h-14" aria-hidden="true"><path data-shape="flower8" fill="var(--md-primary)"/></svg>
      <h3 class="headline text-lg mt-4">Elevated</h3><p class="text-sm text-on-surface-variant flex-1">A soft shadow lifts it off the surface.</p>
      <button class="btn btn-sm v-tonal sl spring mt-3 self-start">Action</button>
    </article>
    <article class="rounded-xl p-5 flex flex-col shadow-[inset_0_0_0_1px_var(--md-outline-variant)]">
      <svg viewBox="0 0 48 48" class="w-14 h-14" aria-hidden="true"><path data-shape="clover4" fill="var(--md-tertiary)"/></svg>
      <h3 class="headline text-lg mt-4">Outlined</h3><p class="text-sm text-on-surface-variant flex-1">A hairline instead of a fill.</p>
      <button class="btn btn-sm v-outlined sl spring mt-3 self-start">Action</button>
    </article>
  </div>`,

  shapes: `<div class="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-2" id="cShapes"></div>`,

  color: `<div class="grid sm:grid-cols-2 gap-6">
    ${['Light', 'Dark'].map((m, mi) => `<div><div class="label-caps mb-3">${m}</div><div class="grid grid-cols-2 lg:grid-cols-4 gap-2">
      ${colorRoles.map(([tok, l, d, on]) => {
        const bg = mi ? d : l, fg = ((colorRoles.find(r => r[0] === on) || onColors[on]) || [])[mi ? 2 : 1];
        return `<div class="sw-chip" style="background:${bg};color:${fg}"><span>${tok}</span><code>${bg}</code></div>`;
      }).join('')}
    </div></div>`).join('')}
  </div>`,

  type: `<div class="flex flex-col gap-4">
    <div class="display text-[clamp(44px,7vw,88px)]">Display large</div>
    <div class="display text-[clamp(32px,4.5vw,56px)]">Display medium</div>
    <div class="headline text-3xl">Headline · emphasized</div>
    <div class="headline text-xl">Title</div>
    <p class="text-base max-w-prose">Body text stays calm and readable at 16px while the display type does the shouting. Roboto Flex’s width axis gives the expressive headlines their character.</p>
    <div class="label-caps">Label · caps</div>
  </div>`,

  motion: `<div class="flex flex-col gap-3" id="cMotion">
    ${[['--sp', '--sd', 'Default · 400ms', 'primary'], ['--sp-fast', '--sd-fast', 'Fast · 200ms, small things', 'tertiary'], ['--sp-slow', '--sd-slow', 'Slow · 480ms, big surfaces', 'secondary']].map(([e, d, l, t]) => `
      <div><div class="text-sm font-semibold mb-1.5"><code>${e}</code> · ${l}</div>
      <div class="mv-track"><div class="mv-box" style="background: var(--md-${t}); transition: translate var(${d}) var(${e}), border-radius var(${d}) var(${e}), rotate var(${d}) var(${e})"></div></div></div>`).join('')}
    <button class="btn btn-sm v-filled sl spring self-start mt-2" id="cMotionBtn">${ic('play_arrow')}Play</button>
  </div>`,
};

const META = {
  buttons: ['Five sizes, six variants. Round at rest, square when selected, tighter while pressed.', true],
  'icon-buttons': ['Narrow, default and wide widths, in 40 and 56px.'],
  groups: ['Neighbours react to each other.'],
  fabs: ['Floating action buttons, extended FAB and a FAB menu.'],
  chips: ['Filter, assist and input chips.'],
  badges: ['Counts, dots and status pills.'],
  selection: ['Switch, checkbox (with indeterminate) and radio.'],
  sliders: ['Thick track, gapped bar handle, value label while dragging.'],
  fields: ['Filled and outlined, icons, error state, textarea and select.', true],
  search: ['Pill search bar.'],
  menus: ['Positioned so nothing clips them; full keyboard support.'],
  tooltips: ['Plain and rich tooltips via data-tip.'],
  progress: ['Wavy linear and circular progress, morphing loading indicators.', true],
  dialogs: ['Dialog and side sheet.'],
  snackbar: ['Short confirmations with an optional action.'],
  tabs: ['Primary tabs and expressive pill tabs.'],
  lists: ['Segmented list: items join into one rounded block.'],
  cards: ['Filled, elevated and outlined.', true],
  shapes: ['Every shape in the engine. Click a tile to morph it.', true],
  color: ['Bloom color roles in light and dark.', true],
  type: ['Roboto Flex: emphasized display, calm body.'],
  motion: ['The three springs every component uses.'],
};

const sec = (id, label) => {
  const [sub, wide] = META[id];
  return `<section id="c-${id}" class="card bg-surface-container-low p-5 sm:p-7 scroll-mt-40 min-w-0 ${wide ? 'xl:col-span-2' : ''}" style="--tf-bg: var(--md-surface-container-low)" aria-labelledby="h-${id}" data-sec="${id}">
    <div class="flex items-start gap-3 mb-5">
      <div class="flex-1 min-w-0"><h2 id="h-${id}" class="headline text-2xl" tabindex="-1">${label}</h2><p class="text-sm text-on-surface-variant mt-1">${sub}</p></div>
      <button class="ibtn v-standard sl spring flex-none" data-copy="${id}" aria-label="Copy ${label} HTML" data-tip="Copy HTML">${ic('content_copy')}</button>
    </div>
    <div class="flex flex-col gap-6 min-w-0">${DEMOS[id]}</div>
  </section>`;
};

const DIALOGS = `
  <div id="cDialog" class="dialog" role="dialog" aria-modal="true" aria-labelledby="cDlgT" aria-describedby="cDlgD" inert>
    <svg viewBox="0 0 48 48" class="w-14 h-14" aria-hidden="true"><path data-shape="softBurst" fill="var(--md-tertiary-container)"/></svg>
    <h2 id="cDlgT" class="headline text-2xl mt-4">Discard draft?</h2>
    <p id="cDlgD" class="text-on-surface-variant mt-2">Your changes to “Holiday campaign” haven’t been saved and will be lost.</p>
    <div class="flex justify-end gap-2 mt-6"><button class="btn btn-sm v-text sl spring" data-close>Keep editing</button><button class="btn btn-sm v-filled sl spring" data-close data-snack="Draft discarded">Discard</button></div>
  </div>
  <aside id="cSheet" class="sheet" role="dialog" aria-modal="true" aria-labelledby="cSheetT" inert>
    <div class="flex items-center gap-3 p-6 pb-2"><h2 id="cSheetT" class="headline text-2xl flex-1">Filters</h2><button class="ibtn v-standard sl spring" data-close aria-label="Close filters">${ic('close')}</button></div>
    <div class="p-6 flex flex-col gap-6 flex-1">
      ${row('Status', ['Paid', 'Pending', 'Shipped', 'Refunded'].map((t, i) => `<button class="chip sl spring" data-toggle aria-pressed="${i < 2}"><span class="ms chk" aria-hidden="true">check</span>${t}</button>`).join(''), 'flex flex-wrap gap-2')}
      ${row('Amount', slider({ value: 250, min: 0, max: 1000, label: 'Maximum amount', prefix: '$' }), 'pt-6')}
      <label class="flex items-center justify-between gap-4"><span class="font-semibold">Only show flagged</span>${sw({ label: 'Only show flagged' })}</label>
    </div>
    <div class="p-6 flex justify-end gap-2"><button class="btn btn-sm v-text sl spring" data-close>Reset</button><button class="btn btn-sm v-filled sl spring" data-close data-snack="Filters applied">Apply</button></div>
  </aside>`;

export default function render(main, ctx) {
  main.innerHTML = `
  <div class="grid grid-cols-1 gap-4">
    ${pageHeader({ title: 'Components', sub: 'Every Bloom building block, live. Copy the HTML for any section.', actions: `<a href="#/help" class="btn btn-sm v-tonal sl spring">${ic('menu_book')}Usage notes</a>` })}
    <nav aria-label="Component sections" class="min-w-0 sticky top-[80px] z-30 -mx-3 md:-mx-6 px-3 md:px-6 py-2 bg-surface/85 backdrop-blur-xl">
      <div class="cnav flex gap-2 overflow-x-auto">${sections.map(([id, l]) => `<button class="chip sl spring flex-none" data-jump="${id}">${l}</button>`).join('')}</div>
    </nav>
    <div class="grid grid-cols-1 xl:grid-cols-2 xl:grid-flow-row-dense items-start gap-4 min-w-0">${sections.map(([id, l]) => sec(id, l)).join('')}</div>
  </div>
  ${DIALOGS}`;
  hydrate(main, ctx);
  const q = s => $(s, main);
  const later = (fn, ms) => { const t = setTimeout(fn, ms); ctx.cleanup(() => clearTimeout(t)); };

  /* section nav + scroll spy */
  const nav = $$('[data-jump]', main);
  nav.forEach(b => b.addEventListener('click', () => {
    const s = q('#c-' + b.dataset.jump);
    s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    s.querySelector('h2').focus({ preventScroll: true });
  }));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      nav.forEach(b => {
        const on = b.dataset.jump === en.target.dataset.sec;
        on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
        if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
    });
  }, { rootMargin: '-140px 0px -60% 0px' });
  $$('[data-sec]', main).forEach(s => spy.observe(s));
  ctx.cleanup(() => spy.disconnect());

  /* copy HTML */
  main.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const html = DEMOS[b.dataset.copy].replace(/\n\s+/g, '\n').trim();
    try { await navigator.clipboard.writeText(html); }
    catch {
      const ta = document.createElement('textarea'); ta.value = html; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    b.firstElementChild.textContent = 'check';
    later(() => (b.firstElementChild.textContent = 'content_copy'), 1400);
    snack(`${b.getAttribute('aria-label').replace('Copy ', '').replace(' HTML', '')} HTML copied`);
  });

  /* menus (they move to <body>; take them away again on leave) */
  const menus = [['#cSplit', '#cSplitMenu', 'bottom-end'], ['#cMenuBtn', '#cMenu', 'bottom-start'], ['#cKebab', '#cKebabMenu', 'bottom-end']].map(([t, m, p]) => { const el = q(m); bindMenu(q(t), el, { placement: p }); return el; });
  const fabMenu = q('#cFabMenu'), fab = q('#cFab');
  bindMenu(fab, fabMenu, { placement: 'top-start', onOpen: () => { fab.firstElementChild.textContent = 'close'; fabMenu.style.alignItems = 'flex-start'; }, onClose: () => (fab.firstElementChild.textContent = 'add') });
  $$('.fab-item', fabMenu).forEach(i => { i.style.transformOrigin = 'left center'; i.addEventListener('click', () => snack(`New ${i.textContent.trim().toLowerCase()}`)); });
  menus.forEach(m => $$('button', m).forEach(i => i.addEventListener('click', () => snack(i.textContent.trim()))));
  ctx.cleanup(() => [...menus, fabMenu].forEach(m => m.remove()));

  /* chips: remove input chips */
  main.addEventListener('click', e => {
    const r = e.target.closest('[data-remove]'); if (!r) return;
    const chip = r.closest('.input-chip'), next = chip.nextElementSibling?.querySelector('[data-remove]') || chip.previousElementSibling?.querySelector('[data-remove]');
    const name = chip.textContent.trim();
    leave(chip).then(() => { snack(`${name} removed`); next ? next.focus() : q('#h-chips').focus(); });
  });

  /* indeterminate checkbox */
  $$('[data-indeterminate]', main).forEach(i => { i.indeterminate = true; i.nextElementSibling.firstElementChild.textContent = 'remove'; i.addEventListener('change', () => (i.nextElementSibling.firstElementChild.textContent = 'check'), { once: true }); });

  /* progress */
  const wl1 = wavyLinear(q('#cWl1'), { value: 0 });
  const wl2 = wavyLinear(q('#cWl2'), { indeterminate: true });
  const cw1 = wavyCircular(q('#cCw1'), { value: 0 });
  const cw2 = wavyCircular(q('#cCw2'), { indeterminate: true, color: 'var(--md-tertiary)' });
  ctx.cleanup(() => [wl1, wl2, cw1, cw2].forEach(w => w.destroy()));
  later(() => { wl1.set(0.45); cw1.set(0.65); }, 300);
  q('#cWl1R').addEventListener('input', e => {
    const v = +e.target.value; wl1.set(v / 100);
    q('#cWl1V').textContent = v + '%'; q('#cWl1').setAttribute('aria-valuenow', v);
  });
  let loaders = [];
  const startLoaders = () => { loaders = [loadingIndicator(q('#cLd1')), loadingIndicator(q('#cLd2'), { offset: 3 })]; };
  startLoaders();
  ctx.cleanup(() => loaders.forEach(s => s()));
  q('#cLdToggle').addEventListener('click', e => {
    const b = e.currentTarget, playing = b.getAttribute('aria-pressed') === 'true';
    if (playing) { loaders.forEach(s => s()); loaders = []; } else startLoaders();
    b.setAttribute('aria-pressed', !playing);
    b.innerHTML = playing ? `${ic('play_arrow')}Play loaders` : `${ic('pause')}Pause loaders`;
  });

  /* dialogs, sheet, snackbar */
  q('#cOpenDialog').addEventListener('click', () => openModal(q('#cDialog')));
  q('#cOpenSheet').addEventListener('click', () => openModal(q('#cSheet')));
  q('#cSnack1').addEventListener('click', () => snack('Message archived'));
  q('#cSnack2').addEventListener('click', () => snack('Conversation deleted', 'Undo', () => snack('Conversation restored')));

  /* tabs: make sure the first ones are selected through the shared helper */
  selectTab(q('#cT1-0')); selectTab(q('#cT2-0'));

  /* shapes gallery */
  const grid = q('#cShapes');
  const fills = ['primary', 'tertiary', 'secondary', 'on-primary-container'];
  grid.innerHTML = SHAPE_NAMES.map((n, i) => `<button class="shape-tile sl spring rounded-md bg-surface-container aspect-square grid place-items-center gap-0 p-2" aria-label="${n}, click to morph" data-i="${i}">
      <svg viewBox="0 0 48 48" class="w-[62%] h-[62%]" aria-hidden="true"><path fill="var(--md-${fills[i % 4]})"/></svg><span class="text-[11px] text-on-surface-variant truncate max-w-full" aria-hidden="true">${n}</span></button>`).join('');
  $$('.shape-tile', grid).forEach((b, i) => {
    const m = morph(b.querySelector('path'), { shape: SHAPE_NAMES[i], r: 22 });
    ctx.cleanup(() => m.destroy());
    let k = i;
    b.addEventListener('click', () => {
      k = (k + 1) % SHAPE_NAMES.length; m.to(SHAPE_NAMES[k]);
      b.querySelector('span').textContent = SHAPE_NAMES[k];
      b.setAttribute('aria-label', `${SHAPE_NAMES[k]}, click to morph`);
    });
  });

  /* motion */
  const tracks = $$('.mv-track', main);
  const sizeTracks = () => tracks.forEach(t => t.style.setProperty('--w', t.clientWidth + 'px'));
  sizeTracks(); addEventListener('resize', sizeTracks); ctx.cleanup(() => removeEventListener('resize', sizeTracks));
  q('#cMotionBtn').addEventListener('click', e => {
    const on = !tracks[0].hasAttribute('data-on');
    tracks.forEach(t => t.toggleAttribute('data-on', on));
    e.currentTarget.innerHTML = on ? `${ic('replay')}Back` : `${ic('play_arrow')}Play`;
  });
}

