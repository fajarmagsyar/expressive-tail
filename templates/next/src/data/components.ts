import { shapePath, type ShapeName } from 'expressivetail';

export type SectionId =
  | 'buttons' | 'icon-buttons' | 'groups' | 'fabs' | 'chips' | 'badges' | 'selection' | 'sliders' | 'fields' | 'search' | 'menus' | 'tooltips'
  | 'progress' | 'dialogs' | 'snackbar' | 'tabs' | 'lists' | 'cards' | 'shapes' | 'color' | 'type' | 'motion';

/** Bloom color roles: [token, light, dark, text-on token (for the label)] */
export const colorRoles: [string, string, string, string][] = [
  ['primary', '#6D3FE0', '#CFBCFF', 'on-primary'],
  ['on-primary', '#FFFFFF', '#3A0093', 'primary'],
  ['primary-container', '#E8DDFF', '#5225C7', 'on-primary-container'],
  ['on-primary-container', '#22005D', '#E8DDFF', 'primary-container'],
  ['secondary', '#6E5A86', '#D9BFF5', 'on-secondary'],
  ['secondary-container', '#EEDCFF', '#55426D', 'on-secondary-container'],
  ['tertiary', '#B5246E', '#FFB0CF', 'on-tertiary'],
  ['tertiary-container', '#FFD8E7', '#8E0052', 'on-tertiary-container'],
  ['error', '#BA1A1A', '#FFB4AB', 'on-error'],
  ['error-container', '#FFDAD6', '#93000A', 'on-error-container'],
  ['surface', '#FDF7FF', '#15121A', 'on-surface'],
  ['surface-container-low', '#F8F1FD', '#1D1A22', 'on-surface'],
  ['surface-container', '#F2EBF8', '#221E27', 'on-surface'],
  ['surface-container-high', '#ECE5F2', '#2C2832', 'on-surface'],
  ['surface-container-highest', '#E6DFEC', '#37333D', 'on-surface'],
  ['on-surface', '#1D1A22', '#E7E0EC', 'surface'],
  ['on-surface-variant', '#4A4456', '#CCC3D8', 'surface'],
  ['outline', '#7B7487', '#968EA2', 'surface'],
  ['outline-variant', '#CCC3D8', '#4A4456', 'on-surface'],
  ['inverse-surface', '#322F37', '#E7E0EC', 'inverse-on-surface'],
];

/** "on" roles that are not shown as swatches themselves: [token, light, dark] */
export const onColors: Record<string, [string, string, string]> = {
  'on-secondary': ['on-secondary', '#FFFFFF', '#3E2A55'],
  'on-tertiary': ['on-tertiary', '#FFFFFF', '#5E0038'],
  'on-error': ['on-error', '#FFFFFF', '#690005'],
  'on-error-container': ['on-error-container', '#410002', '#FFDAD6'],
  'on-secondary-container': ['on-secondary-container', '#27173F', '#EEDCFF'],
  'on-tertiary-container': ['on-tertiary-container', '#3E0021', '#FFD8E7'],
  'inverse-on-surface': ['inverse-on-surface', '#F5EEFA', '#322F37'],
};

/** Swatch colors for a role in light (0) or dark (1) mode. */
export const swatch = ([tok, l, d, on]: [string, string, string, string], dark: boolean) => {
  const bg = dark ? d : l;
  const pair = colorRoles.find(r => r[0] === on) ?? onColors[on];
  return { tok, bg, fg: pair ? pair[dark ? 2 : 1] : undefined };
};

export const sections: [SectionId, string][] = [
  ['buttons', 'Buttons'], ['icon-buttons', 'Icon buttons'], ['groups', 'Button groups'], ['fabs', 'FABs'], ['chips', 'Chips'], ['badges', 'Badges'],
  ['selection', 'Selection'], ['sliders', 'Sliders'], ['fields', 'Text fields'], ['search', 'Search'], ['menus', 'Menus'], ['tooltips', 'Tooltips'],
  ['progress', 'Progress'], ['dialogs', 'Dialogs & sheets'], ['snackbar', 'Snackbar'], ['tabs', 'Tabs'], ['lists', 'Lists'], ['cards', 'Cards'],
  ['shapes', 'Shapes'], ['color', 'Color'], ['type', 'Type'], ['motion', 'Motion'],
];

/** [subtitle, wide (spans two columns on xl)] */
export const sectionMeta: Record<SectionId, [string, boolean?]> = {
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

export const people: [string, string, ShapeName, 'primary' | 'tertiary' | 'secondary'][] = [
  ['Mira Okafor', 'Head of Design', 'cookie9', 'primary'],
  ['Jonas Becker', 'Frontend Lead', 'flower8', 'tertiary'],
  ['Sana Iqbal', 'Growth', 'clover4', 'secondary'],
];

export const motionSprings: [string, string, string, string][] = [
  ['--sp', '--sd', 'Default · 400ms', 'primary'],
  ['--sp-fast', '--sd-fast', 'Fast · 200ms, small things', 'tertiary'],
  ['--sp-slow', '--sd-slow', 'Slow · 480ms, big surfaces', 'secondary'],
];

/* ═════════════ plain-HTML snippets: what "Copy HTML" puts on the clipboard ═════════════
   Framework-free markup that works with expressive.css alone (same as the vanilla template). */

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const ic = (n: string, cls = '') => `<span class="ms${cls ? ' ' + cls : ''}" aria-hidden="true">${n}</span>`;
const row = (label: string, body: string, cls = 'flex flex-wrap items-center gap-3') => `<div><div class="label-caps mb-3">${label}</div><div class="${cls}">${body}</div></div>`;
const TONE_FILL = { primary: ['var(--md-primary-container)', 'var(--md-on-primary-container)'], secondary: ['var(--md-secondary-container)', 'var(--md-on-secondary-container)'], tertiary: ['var(--md-tertiary-container)', 'var(--md-on-tertiary-container)'] } as const;
const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
const avatar = (name: string, shape: ShapeName = 'cookie9', tone: keyof typeof TONE_FILL = 'primary', cls = 'w-10 h-10') =>
  `<svg viewBox="0 0 48 48" class="${cls} flex-none hover-twist" aria-hidden="true"><path d="${shapePath(shape)}" fill="${TONE_FILL[tone][0]}"/><text x="24" y="29.5" text-anchor="middle" font-size="15" font-weight="760" fill="${TONE_FILL[tone][1]}">${esc(initials(name))}</text></svg>`;
const slider = ({ value = 40, min = 0, max = 100, label, xl = false, icon = '', prefix = '' }: { value?: number; min?: number; max?: number; label: string; xl?: boolean; icon?: string; prefix?: string }) => `
  <div class="slider${xl ? ' xl' : ''}" style="--v:${(value - min) / (max - min)}"><div class="sa">${icon ? `<span class="ms" aria-hidden="true">${icon}</span>` : ''}</div><div class="sh"></div><div class="si"></div><div class="lbl" aria-hidden="true">${prefix}${value}</div><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${esc(label)}" data-prefix="${prefix}" /></div>`;
const sw = ({ checked = false, label }: { checked?: boolean; label: string }) =>
  `<label class="sw"><input type="checkbox" role="switch" ${checked ? 'checked' : ''}  aria-label="${esc(label)}" /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label>`;
const cb = ({ checked = false, attrs = '' }: { checked?: boolean; attrs?: string }) =>
  `<label class="cb"><input type="checkbox" ${checked ? 'checked' : ''} ${attrs} /><span class="box"><span class="ms" aria-hidden="true">check</span></span></label>`;

const html = (): Record<SectionId, string> => ({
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
    ${people.map(([n, r, s, t]) => `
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
      ${colorRoles.map(r => { const { tok, bg, fg } = swatch(r, mi === 1); return `<div class="sw-chip" style="background:${bg};color:${fg}"><span>${tok}</span><code>${bg}</code></div>`; }).join('')}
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
    ${motionSprings.map(([e, d, l, t]) => `
      <div><div class="text-sm font-semibold mb-1.5"><code>${e}</code> · ${l}</div>
      <div class="mv-track"><div class="mv-box" style="background: var(--md-${t}); transition: translate var(${d}) var(${e}), border-radius var(${d}) var(${e}), rotate var(${d}) var(${e})"></div></div></div>`).join('')}
    <button class="btn btn-sm v-filled sl spring self-start mt-2" id="cMotionBtn">${ic('play_arrow')}Play</button>
  </div>`,
});

let cache: Record<SectionId, string> | null = null;
/** Plain HTML for a section, whitespace-tidied. Built lazily (client-side, on first copy). */
export function sectionHtml(id: SectionId) {
  cache ??= html();
  return cache[id].replace(/\n\s+/g, '\n').trim();
}
