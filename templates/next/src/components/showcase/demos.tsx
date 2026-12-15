'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { SHAPE_NAMES, loadingIndicator, morph, reducedMotion } from 'expressivetail';
import { colorRoles, motionSprings, people, swatch, type SectionId } from '../../data/components';
import { leave } from '../../lib/motion';
import { cn } from '../../lib/cn';
import {
  Avatar, Button, Checkbox, Chip, ConnectedGroup, Icon, IconButton, Shape, Sheet, StatusPill, Switch, WavyCircular, WavyLinear, useSnackbar,
} from '../ui';
import { KitMenuItem, KitTabs, PlainDialog, RangeSlider, useAnchoredMenu } from './kit';

const Row = ({ label, className = 'flex flex-wrap items-center gap-3', children }: { label: string; className?: string; children: ReactNode }) => (
  <div><div className="label-caps mb-3">{label}</div><div className={className}>{children}</div></div>
);

function ToggleButton({ initial, ...p }: Omit<Parameters<typeof Button>[0], 'selected' | 'onClick'> & { initial: boolean }) {
  const [on, setOn] = useState(initial);
  return <Button {...p} selected={on} onClick={() => setOn(!on)} />;
}
function ToggleIcon({ initial, ...p }: Omit<Parameters<typeof IconButton>[0], 'selected' | 'onClick'> & { initial: boolean }) {
  const [on, setOn] = useState(initial);
  return <IconButton {...p} selected={on} onClick={() => setOn(!on)} />;
}
function ToggleChip({ initial, children }: { initial: boolean; children: ReactNode }) {
  const [on, setOn] = useState(initial);
  return <Chip selected={on} onClick={() => setOn(!on)}>{children}</Chip>;
}

/* ───────────── buttons ───────────── */
function Buttons() {
  return (
    <>
      <Row label="Sizes · XS → XL" className="flex flex-wrap items-end gap-3">
        <Button size="xs">XSmall</Button>
        <Button size="sm">Small</Button>
        <Button size="md" icon="add">Medium</Button>
        <Button size="lg" icon="send">Large</Button>
        <Button size="xl" variant="tertiary" icon="bolt" iconFilled>XL</Button>
      </Row>
      <Row label="Variants">
        <Button>Filled</Button>
        <Button variant="tonal">Tonal</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="elevated">Elevated</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="text">Text</Button>
      </Row>
      <Row label="Toggle · round → square when selected">
        <ToggleButton size="md" variant="toggle" icon="favorite" initial>Liked</ToggleButton>
        <ToggleButton size="md" variant="toggle" icon="bookmark" initial={false}>Save</ToggleButton>
      </Row>
      <Row label="Shape & state">
        <Button size="md" square icon="crop_square">Square</Button>
        <Button size="md" variant="tonal" icon="block" disabled>Disabled</Button>
        <Button variant="outlined" trailingIcon="arrow_forward">Trailing</Button>
      </Row>
    </>
  );
}

function IconButtons() {
  return (
    <>
      <Row label="Widths · narrow / default / wide">
        <IconButton icon="star" label="Star" width="narrow" variant="tonal" data-tip="Narrow" />
        <IconButton icon="favorite" label="Heart" variant="tonal" data-tip="Default" />
        <IconButton icon="push_pin" label="Pin" width="wide" variant="tonal" data-tip="Wide" />
      </Row>
      <Row label="Sizes & variants">
        <IconButton icon="edit" label="Edit" variant="filled" />
        <IconButton icon="edit" label="Edit, medium" size="md" variant="filled" />
        <IconButton icon="send" label="Send" size="md" width="wide" variant="tertiary" />
        <IconButton icon="share" label="Share" size="md" variant="outlined" />
        <IconButton icon="more_vert" label="More" size="md" />
      </Row>
      <Row label="Toggle">
        <ToggleIcon icon="mic" label="Microphone" size="md" variant="toggle" initial={false} />
        <ToggleIcon icon="videocam" label="Camera" size="md" variant="toggle" initial />
        <ToggleIcon icon="favorite" label="Favourite" size="md" initial={false} />
      </Row>
    </>
  );
}

function Groups() {
  const snack = useSnackbar();
  const [range, setRange] = useState<'day' | 'week' | 'month'>('week');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const m = useAnchoredMenu({ placement: 'bottom-end' });
  const items = [['mail', 'New email'], ['event', 'New event'], ['task_alt', 'New task']];
  return (
    <>
      <Row label="Standard · the pressed button grows" className="">
        <div className="sgroup w-full max-w-md" role="group" aria-label="Playback">
          <Button size="md" variant="tonal" aria-label="Previous"><Icon name="skip_previous" /></Button>
          <Button size="md" aria-label="Play"><Icon name="play_arrow" filled /></Button>
          <Button size="md" variant="tonal" aria-label="Next"><Icon name="skip_next" /></Button>
        </div>
      </Row>
      <Row label="Connected · single select">
        <ConnectedGroup label="Range" showCheck value={range} onChange={setRange}
          options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
        <ConnectedGroup label="View" size="md" value={view} onChange={setView}
          options={[{ value: 'grid', label: null, icon: 'grid_view', ariaLabel: 'Grid view' }, { value: 'list', label: null, icon: 'view_list', ariaLabel: 'List view' }]} />
      </Row>
      <Row label="Split button">
        <div className="split md">
          <Button size="md" icon="edit" className="lead">Compose</Button>
          <Button size="md" className="trail" aria-label="More compose options" {...m.triggerProps}><Icon name="keyboard_arrow_down" /></Button>
        </div>
        {m.render(items.map(([i, l]) => <KitMenuItem key={l} icon={i} onClick={() => snack(l)}>{l}</KitMenuItem>), { label: 'Compose options' })}
      </Row>
    </>
  );
}

function Fabs() {
  const snack = useSnackbar();
  const m = useAnchoredMenu({ placement: 'top-start', kind: 'fabmenu' });
  const items = [['photo_camera', 'Photo'], ['description', 'Document'], ['event', 'Event']];
  return (
    <>
      <Row label="Sizes & colors" className="flex flex-wrap items-end gap-4">
        <button type="button" className="fab sl spring" aria-label="Create"><Icon name="edit" /></button>
        <button type="button" className="fab tertiary sl spring" aria-label="Add"><Icon name="add" /></button>
        <button type="button" className="fab lg sl spring" aria-label="Create, large"><Icon name="edit" /></button>
        <button type="button" className="fab ext sl spring"><Icon name="edit" /><span className="fab-lab">Compose</span></button>
      </Row>
      <Row label="FAB menu">
        <button type="button" className="fab tertiary sl spring" aria-label="Create" {...m.triggerProps}><Icon name={m.open ? 'close' : 'add'} /></button>
        {m.render(items.map(([i, l], k) => (
          <button key={l} type="button" role="menuitem" tabIndex={-1} className="fab-item sl" style={{ '--i': items.length - 1 - k, transformOrigin: 'left center' } as CSSProperties}
            onClick={() => snack(`New ${l.toLowerCase()}`)}>
            <Icon name={i} />{l}
          </button>
        )), { label: 'Create', style: { alignItems: 'flex-start' } })}
      </Row>
    </>
  );
}

function InputChip({ name, onRemove }: { name: string; onRemove: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span ref={ref} className="chip pl-1! pr-1! gap-2 input-chip">
      <Avatar name={name} shape="cookie9" className="w-6 h-6" />{name}
      <button type="button" className="ibtn w-7! h-7! v-standard sl" aria-label={`Remove ${name}`} data-remove onClick={() => onRemove(ref.current!)}>
        <Icon name="close" className="text-[18px]" />
      </button>
    </span>
  );
}

function Chips() {
  const snack = useSnackbar();
  const [names, setNames] = useState(['Mira Okafor', 'Jonas Becker', 'Sana Iqbal']);
  const remove = (name: string) => async (el: HTMLElement) => {
    const i = names.indexOf(name);
    const next = names[i + 1] ?? names[i - 1];
    if (!reducedMotion()) await leave(el);
    setNames(ns => ns.filter(n => n !== name));
    snack(`${name} removed`);
    requestAnimationFrame(() => {
      const target = next ? document.querySelector<HTMLElement>(`[data-remove][aria-label="Remove ${next}"]`) : document.getElementById('h-chips');
      target?.focus();
    });
  };
  return (
    <>
      <Row label="Filter" className="flex flex-wrap gap-2">
        {['Vegan', 'Gluten-free', 'Spicy', 'Under 30 min'].map((t, i) => <ToggleChip key={t} initial={i % 3 === 0}>{t}</ToggleChip>)}
      </Row>
      <Row label="Assist" className="flex flex-wrap gap-2">
        {[['event', 'Add to calendar'], ['directions', 'Directions'], ['share', 'Share']].map(([i, l]) => (
          <button key={l} type="button" className="chip sl spring"><Icon name={i} className="text-[18px] mr-2 text-primary" />{l}</button>
        ))}
      </Row>
      <Row label="Input · removable" className="flex flex-wrap gap-2">
        {names.map(n => <InputChip key={n} name={n} onRemove={remove(n)} />)}
      </Row>
    </>
  );
}

function Badges() {
  return (
    <Row label="On icons & navigation">
      <button type="button" className="ibtn md v-standard sl spring relative" aria-label="Notifications, 3 unread"><Icon name="notifications" /><span className="badge" aria-hidden="true">3</span></button>
      <button type="button" className="ibtn md v-standard sl spring relative" aria-label="Messages, new"><Icon name="forum" /><span className="badge dot" aria-hidden="true" /></button>
      <button type="button" className="ibtn md v-standard sl spring relative" aria-label="Inbox, more than 99"><Icon name="inbox" /><span className="badge" aria-hidden="true">99+</span></button>
      <StatusPill status="ok">Paid</StatusPill><StatusPill status="warn">Pending</StatusPill><StatusPill status="err">Refunded</StatusPill><StatusPill status="idle">Shipped</StatusPill>
    </Row>
  );
}

function IndeterminateCheckbox() {
  const ref = useRef<HTMLInputElement>(null);
  const [mixed, setMixed] = useState(true);
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed; }, [mixed]);
  return (
    <label className="cb">
      <input ref={ref} type="checkbox" onChange={() => setMixed(false)} />
      <span className="box"><Icon name={mixed ? 'remove' : 'check'} /></span>
    </label>
  );
}

function Selection() {
  return (
    <>
      <Row label="Switch">
        <Switch defaultChecked aria-label="Wi-Fi" /><span className="text-sm">Wi-Fi</span>
        <Switch aria-label="Bluetooth" /><span className="text-sm">Bluetooth</span>
      </Row>
      <Row label="Checkbox">
        <label className="flex items-center gap-1 text-sm cursor-pointer"><Checkbox as="span" defaultChecked />Email</label>
        <label className="flex items-center gap-1 text-sm cursor-pointer"><Checkbox as="span" />SMS</label>
        <label className="flex items-center gap-1 text-sm cursor-pointer"><IndeterminateCheckbox />All channels</label>
      </Row>
      <div><div className="label-caps mb-3">Radio</div>
        <div className="flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Shipping">
          {['Standard', 'Express', 'Pickup'].map((t, i) => (
            <label key={t} className="flex items-center gap-1 text-sm cursor-pointer"><span className="rb"><input type="radio" name="cShip" defaultChecked={i === 0} /><span className="dot" /></span>{t}</label>
          ))}
        </div>
      </div>
    </>
  );
}

function Sliders() {
  return (
    <div className="grid md:grid-cols-3 gap-8 pt-6">
      <Row label="Standard" className=""><RangeSlider defaultValue={40} label="Standard slider" /></Row>
      <Row label="XL with icon" className=""><RangeSlider defaultValue={70} label="Volume" xl icon="volume_up" /></Row>
      <Row label="Disabled" className="">
        <div className="slider" style={{ '--v': 0.3 } as CSSProperties} aria-disabled="true"><div className="sa" /><div className="sh" /><div className="si" /><input type="range" defaultValue={30} disabled aria-label="Disabled slider" /></div>
      </Row>
    </div>
  );
}

function Fields() {
  return (
    <div className="grid md:grid-cols-2 gap-x-4 gap-y-5">
      <label className="tf filled"><input placeholder=" " defaultValue="Ada Lovelace" /><span>Filled</span></label>
      <label className="tf outlined"><input placeholder=" " /><span>Outlined</span></label>
      <label className="tf filled has-icon"><Icon name="mail" className="tf-icon" /><input type="email" placeholder=" " /><span>Leading icon</span></label>
      <div>
        <label className="tf filled tf-error"><input placeholder=" " defaultValue="ada@" aria-invalid="true" aria-describedby="cErrHelp" /><span>Email</span></label>
        <p id="cErrHelp" className="tf-help err">Enter a complete email address.</p>
      </div>
      <label className="tf filled"><textarea placeholder=" " rows={3} /><span>Textarea</span></label>
      <div className="flex flex-col gap-5">
        <label className="tf filled"><select><option>Standard shipping</option><option>Express</option><option>Pickup</option></select><span>Select</span><Icon name="expand_more" className="tf-trail" /></label>
        <label className="tf outlined has-icon"><Icon name="payments" className="tf-icon" /><input inputMode="decimal" placeholder=" " defaultValue="129.00" /><span>Price</span></label>
      </div>
    </div>
  );
}

function Search() {
  return (
    <form role="search" className="search max-w-xl" onSubmit={e => e.preventDefault()}>
      <Icon name="search" className="text-on-surface-variant" />
      <input type="search" placeholder="Search components" aria-label="Search components" />
      <IconButton icon="mic" label="Voice search" data-tip="Voice search" />
      <Shape shape="cookie4" fill="var(--md-tertiary-container)" className="w-10 h-10 flex-none">
        <text x="24" y="29.5" textAnchor="middle" fontSize="15" fontWeight="760" fill="var(--md-on-tertiary-container)">ET</text>
      </Shape>
    </form>
  );
}

function Menus() {
  const snack = useSnackbar();
  const sort = useAnchoredMenu({ placement: 'bottom-start' });
  const kebab = useAnchoredMenu({ placement: 'bottom-end' });
  return (
    <Row label="Click or press ↓ on the trigger">
      <Button variant="tonal" icon="sort" {...sort.triggerProps}>Sort by</Button>
      {sort.render(<>
        <KitMenuItem icon="schedule" onClick={() => snack('Newest first')}>Newest first</KitMenuItem>
        <KitMenuItem icon="history" onClick={() => snack('Oldest first')}>Oldest first</KitMenuItem>
        <KitMenuItem icon="payments" onClick={() => snack('Highest amount')}>Highest amount</KitMenuItem>
        <hr role="separator" />
        <KitMenuItem icon="tune" onClick={() => snack('Custom…')}>Custom…</KitMenuItem>
      </>, { label: 'Sort by' })}
      <IconButton icon="more_vert" label="Row actions" size="md" {...kebab.triggerProps} />
      {kebab.render(<>
        <KitMenuItem icon="edit" onClick={() => snack('Edit')}>Edit</KitMenuItem>
        <KitMenuItem icon="content_copy" onClick={() => snack('Duplicate')}>Duplicate</KitMenuItem>
        <KitMenuItem icon="delete" className="text-error!" iconClassName="text-error!" onClick={() => snack('Delete')}>Delete</KitMenuItem>
      </>, { label: 'Row actions' })}
    </Row>
  );
}

function Tooltips() {
  return (
    <>
      <Row label="Plain · hover or keyboard-focus">
        <Button variant="tonal" data-tip="Tooltip on top">Top</Button>
        <Button variant="tonal" data-tip="Tooltip below" data-tip-pos="bottom">Bottom</Button>
        <Button variant="tonal" data-tip="Tooltip to the right" data-tip-pos="right-start">Right</Button>
        <IconButton icon="archive" label="Archive" size="md" data-tip="Archive" />
        <IconButton icon="delete" label="Delete" size="md" data-tip="Delete" />
      </Row>
      <Row label="Rich · with title">
        <Button variant="outlined" icon="info" data-tip-title="Conversion rate" data-tip="Share of sessions that ended with an order. Refunded orders are excluded.">What’s conversion?</Button>
        <IconButton icon="help" label="About springs" size="md" variant="tonal" data-tip-title="Spring motion" data-tip="Bloom animates shape and position with physical springs, and color with simple fades." data-tip-pos="right-start" />
      </Row>
    </>
  );
}

function Loader({ playing, fill, offset = 0 }: { playing: boolean; fill: string; offset?: number }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => (playing ? loadingIndicator(ref.current!, { offset }) : undefined), [playing, offset]);
  return <path ref={ref} fill={fill} />;
}

function Progress() {
  const [v, setV] = useState(45);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="flex flex-col gap-6">
        <div>
          <div className="flex justify-between text-sm mb-2"><span className="font-semibold" id="cWl1L">Determinate</span><span className="tabular-nums text-on-surface-variant">{v}%</span></div>
          <WavyLinear value={v / 100} delay={300} label="Determinate" />
          <input type="range" min={0} max={100} value={v} onChange={e => setV(+e.target.value)} className="w-full mt-3 accent-[var(--md-primary)]" aria-label="Set progress" />
        </div>
        <div><div className="text-sm mb-2 font-semibold">Indeterminate</div><WavyLinear indeterminate label="Indeterminate" /></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><WavyCircular value={0.65} delay={300} className="w-16 h-16" label="Circular, 65 percent" /><span className="text-xs text-on-surface-variant">Circular</span></div>
        <div className="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><WavyCircular indeterminate color="var(--md-tertiary)" className="w-16 h-16" label="Loading" /><span className="text-xs text-on-surface-variant">Indeterminate</span></div>
        <div className="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><span className="rounded-full bg-primary-container p-2.5"><svg viewBox="0 0 48 48" className="w-11 h-11" role="status" aria-label="Loading"><Loader playing={playing} fill="var(--md-primary)" /></svg></span><span className="text-xs text-on-surface-variant">Contained</span></div>
        <div className="rounded-lg bg-surface-container p-3 grid place-items-center gap-2 text-center"><svg viewBox="0 0 48 48" className="w-16 h-16" role="status" aria-label="Loading"><Loader playing={playing} fill="var(--md-tertiary)" offset={3} /></svg><span className="text-xs text-on-surface-variant">Loading indicator</span></div>
        <Button variant="tonal" className="col-span-full justify-self-start" icon={playing ? 'pause' : 'play_arrow'} aria-pressed={playing} onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause loaders' : 'Play loaders'}
        </Button>
      </div>
    </div>
  );
}

function Dialogs() {
  const snack = useSnackbar();
  const [dlg, setDlg] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <>
      <Row label="Modal surfaces trap focus; Esc or the scrim closes them">
        <Button icon="open_in_new" onClick={() => setDlg(true)}>Open dialog</Button>
        <Button variant="tonal" icon="right_panel_open" onClick={() => setSheet(true)}>Open side sheet</Button>
      </Row>
      <PlainDialog open={dlg} onClose={() => setDlg(false)} labelledBy="cDlgT" describedBy="cDlgD">
        <Shape shape="softBurst" fill="var(--md-tertiary-container)" className="w-14 h-14" />
        <h2 id="cDlgT" className="headline text-2xl mt-4">Discard draft?</h2>
        <p id="cDlgD" className="text-on-surface-variant mt-2">Your changes to “Holiday campaign” haven’t been saved and will be lost.</p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="text" onClick={() => setDlg(false)}>Keep editing</Button>
          <Button onClick={() => { setDlg(false); snack('Draft discarded'); }}>Discard</Button>
        </div>
      </PlainDialog>
      <Sheet open={sheet} onClose={() => setSheet(false)} labelledBy="cSheetT">
        <div className="flex items-center gap-3 p-6 pb-2"><h2 id="cSheetT" className="headline text-2xl flex-1">Filters</h2><IconButton icon="close" label="Close filters" onClick={() => setSheet(false)} /></div>
        <div className="p-6 flex flex-col gap-6 flex-1">
          <Row label="Status" className="flex flex-wrap gap-2">
            {['Paid', 'Pending', 'Shipped', 'Refunded'].map((t, i) => <ToggleChip key={t} initial={i < 2}>{t}</ToggleChip>)}
          </Row>
          <Row label="Amount" className="pt-6"><RangeSlider defaultValue={250} min={0} max={1000} label="Maximum amount" prefix="$" /></Row>
          <label className="flex items-center justify-between gap-4"><span className="font-semibold">Only show flagged</span><Switch as="span" aria-label="Only show flagged" /></label>
        </div>
        <div className="p-6 flex justify-end gap-2">
          <Button variant="text" onClick={() => setSheet(false)}>Reset</Button>
          <Button onClick={() => { setSheet(false); snack('Filters applied'); }}>Apply</Button>
        </div>
      </Sheet>
    </>
  );
}

function Snackbar() {
  const snack = useSnackbar();
  return (
    <Row label="Bottom of the screen, announced politely to screen readers">
      <Button variant="tonal" onClick={() => snack('Message archived')}>Show snackbar</Button>
      <Button variant="tonal" onClick={() => snack('Conversation deleted', 'Undo', () => snack('Conversation restored'))}>With action</Button>
    </Row>
  );
}

function Tabs() {
  const [a, setA] = useState('0');
  const [b, setB] = useState('0');
  const primary = ['Overview', 'Activity', 'Settings'], icons = ['dashboard', 'timeline', 'settings'], pill = ['All', 'Unread', 'Starred'];
  return (
    <div className="grid grid-cols-1 gap-6 min-w-0">
      <div>
        <KitTabs idBase="cT1" label="Primary tabs demo" className="overflow-x-auto" value={a} onChange={setA}
          items={primary.map((t, i) => ({ value: String(i), label: <><Icon name={icons[i]} className="max-sm:hidden!" />{t}</> }))} />
        {primary.map((t, i) => <div key={t} role="tabpanel" id={`cT1-panel-${i}`} aria-labelledby={`cT1-tab-${i}`} className="pt-4 text-sm text-on-surface-variant" hidden={a !== String(i)}>{t} panel content. Use ← → to move between tabs.</div>)}
      </div>
      <div>
        <KitTabs idBase="cT2" label="Pill tabs demo" pill value={b} onChange={setB} items={pill.map((t, i) => ({ value: String(i), label: t }))} />
        {pill.map((t, i) => <div key={t} role="tabpanel" id={`cT2-panel-${i}`} aria-labelledby={`cT2-tab-${i}`} className="pt-4 text-sm text-on-surface-variant" hidden={b !== String(i)}>{t} messages appear here.</div>)}
      </div>
    </div>
  );
}

function Lists() {
  return (
    <ul className="xlist max-w-xl">
      {people.map(([n, r, s, t]) => (
        <li key={n} className="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">
          <Avatar name={n} shape={s} tone={t} />
          <div className="flex-1 min-w-0"><div className="font-semibold truncate">{n}</div><div className="text-xs text-on-surface-variant">{r}</div></div>
          <IconButton icon="chat_bubble" label={`Message ${n}`} data-tip="Message" />
        </li>
      ))}
      <li className="flex items-center gap-3 px-4 py-3 bg-surface-container-lowest">
        <span className="ms w-10 h-10 grid place-items-center rounded-full bg-secondary-container text-on-secondary-container" aria-hidden="true">notifications</span>
        <div className="flex-1 font-semibold">Notifications</div>
        <Switch defaultChecked aria-label="Notifications" />
      </li>
    </ul>
  );
}

function Cards() {
  return (
    <div className="grid sm:grid-cols-3 gap-3">
      <article className="rounded-xl bg-surface-container-highest p-3 flex flex-col">
        <svg viewBox="0 0 1 1" className="w-36 h-36 mx-auto" aria-hidden="true"><g clipPath="url(#clip-cookie12)"><rect width="1" height="1" fill="var(--md-tertiary-container)" /><circle cx=".7" cy=".3" r=".3" fill="var(--md-tertiary)" /><rect y=".62" width="1" height=".4" fill="var(--md-primary)" /></g></svg>
        <h3 className="headline text-lg px-2 pt-3">Filled</h3><p className="text-sm text-on-surface-variant px-2">Shape-masked media.</p>
        <Button className="mt-3 self-start">Action</Button>
      </article>
      <article className="rounded-xl bg-surface-container-low p-5 flex flex-col shadow-[0_1px_3px_rgb(0_0_0/.18),0_1px_1px_rgb(0_0_0/.06)]">
        <Shape shape="flower8" className="w-14 h-14" />
        <h3 className="headline text-lg mt-4">Elevated</h3><p className="text-sm text-on-surface-variant flex-1">A soft shadow lifts it off the surface.</p>
        <Button variant="tonal" className="mt-3 self-start">Action</Button>
      </article>
      <article className="rounded-xl p-5 flex flex-col shadow-[inset_0_0_0_1px_var(--md-outline-variant)]">
        <Shape shape="clover4" fill="var(--md-tertiary)" className="w-14 h-14" />
        <h3 className="headline text-lg mt-4">Outlined</h3><p className="text-sm text-on-surface-variant flex-1">A hairline instead of a fill.</p>
        <Button variant="outlined" className="mt-3 self-start">Action</Button>
      </article>
    </div>
  );
}

const FILLS = ['primary', 'tertiary', 'secondary', 'on-primary-container'];
function ShapeTile({ index }: { index: number }) {
  const ref = useRef<SVGPathElement>(null);
  const ctrl = useRef<ReturnType<typeof morph> | null>(null);
  const [k, setK] = useState(index);
  useEffect(() => {
    const m = morph(ref.current!, { shape: SHAPE_NAMES[index], r: 22 });
    ctrl.current = m;
    return () => m.destroy();
  }, [index]);
  const name = SHAPE_NAMES[k];
  return (
    <button type="button" className="shape-tile sl spring rounded-md bg-surface-container aspect-square grid place-items-center gap-0 p-2" aria-label={`${name}, click to morph`}
      onClick={() => { const n = (k + 1) % SHAPE_NAMES.length; setK(n); ctrl.current?.to(SHAPE_NAMES[n]); }}>
      <svg viewBox="0 0 48 48" className="w-[62%] h-[62%]" aria-hidden="true"><path ref={ref} fill={`var(--md-${FILLS[index % 4]})`} /></svg>
      <span className="text-[11px] text-on-surface-variant truncate max-w-full" aria-hidden="true">{name}</span>
    </button>
  );
}

function Shapes() {
  return <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-2">{SHAPE_NAMES.map((n, i) => <ShapeTile key={n} index={i} />)}</div>;
}

function Color() {
  return (
    <div className="grid sm:grid-cols-2 gap-6">
      {['Light', 'Dark'].map((m, mi) => (
        <div key={m}><div className="label-caps mb-3">{m}</div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {colorRoles.map(r => { const { tok, bg, fg } = swatch(r, mi === 1); return <div key={tok} className="sw-chip" style={{ background: bg, color: fg }}><span>{tok}</span><code>{bg}</code></div>; })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Type() {
  return (
    <div className="flex flex-col gap-4">
      <div className="display text-[clamp(44px,7vw,88px)]">Display large</div>
      <div className="display text-[clamp(32px,4.5vw,56px)]">Display medium</div>
      <div className="headline text-3xl">Headline · emphasized</div>
      <div className="headline text-xl">Title</div>
      <p className="text-base max-w-prose">Body text stays calm and readable at 16px while the display type does the shouting. Roboto Flex’s width axis gives the expressive headlines their character.</p>
      <div className="label-caps">Label · caps</div>
    </div>
  );
}

function Motion() {
  const [on, setOn] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const size = () => root.current?.querySelectorAll<HTMLElement>('.mv-track').forEach(t => t.style.setProperty('--w', t.clientWidth + 'px'));
    size();
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, []);
  return (
    <div ref={root} className="flex flex-col gap-3">
      {motionSprings.map(([e, d, l, t]) => (
        <div key={e}><div className="text-sm font-semibold mb-1.5"><code>{e}</code> · {l}</div>
          <div className="mv-track" data-on={on ? '' : undefined}>
            <div className="mv-box" style={{ background: `var(--md-${t})`, transition: `translate var(${d}) var(${e}), border-radius var(${d}) var(${e}), rotate var(${d}) var(${e})` }} />
          </div>
        </div>
      ))}
      <Button className={cn('self-start mt-2')} icon={on ? 'replay' : 'play_arrow'} onClick={() => setOn(!on)}>{on ? 'Back' : 'Play'}</Button>
    </div>
  );
}

export const DEMOS: Record<SectionId, () => ReactNode> = {
  buttons: Buttons, 'icon-buttons': IconButtons, groups: Groups, fabs: Fabs, chips: Chips, badges: Badges, selection: Selection,
  sliders: Sliders, fields: Fields, search: Search, menus: Menus, tooltips: Tooltips, progress: Progress, dialogs: Dialogs,
  snackbar: Snackbar, tabs: Tabs, lists: Lists, cards: Cards, shapes: Shapes, color: Color, type: Type, motion: Motion,
};
