# Components

These are plain CSS classes, so they work in any framework. Interactive state is driven by **ARIA attributes** (`aria-pressed`, `aria-expanded`, `aria-selected`, `aria-current`). Getting the accessibility right is what produces the right look.

Common helper classes:

| Class | Purpose |
|---|---|
| `sl` | State layer: hover and press overlay plus the focus ring |
| `spring` | Spring transitions on shape, size and transforms |
| `ms` | Material Symbols icon. Add `filled` for the filled style (or set `--fill:1`). Always add `aria-hidden="true"` on decorative icons |

---

## Buttons

```html
<button class="btn btn-md v-filled sl spring"><span class="ms" aria-hidden="true">add</span>Create</button>
```

- **Sizes:** `btn-xs` (32px) · `btn-sm` (40) · `btn-md` (56) · `btn-lg` (96) · `btn-xl` (136)
- **Variants:** `v-filled` · `v-tonal` · `v-tertiary` · `v-elevated` · `v-outlined` · `v-text` · `v-standard` (icon-like) · `v-toggle`
- **Shape morph:** round at rest, then `aria-pressed="true"` makes it square, then `:active` makes it tighter. Add `sq` for a square resting shape.
- `disabled` gives 38% opacity and no pointer events.

```html
<!-- toggle button -->
<button class="btn btn-md v-toggle sl spring" aria-pressed="false"><span class="ms" aria-hidden="true">bookmark</span>Save</button>
```

## Icon buttons

```html
<button class="ibtn v-standard sl spring" aria-label="Settings" data-tip="Settings"><span class="ms" aria-hidden="true">settings</span></button>
```

- **Widths:** `narrow` (32) · default (40) · `wide` (52)
- **Size:** `md` (56px)
- **Toggles:** `v-toggle` with `aria-pressed`
- Always give it an `aria-label`. `data-tip` adds a tooltip (see Tooltips below).

## Button groups

```html
<!-- standard: the pressed button grows and its neighbours shrink -->
<div class="sgroup">
  <button class="btn btn-md v-tonal sl spring" aria-label="Previous"><span class="ms" aria-hidden="true">skip_previous</span></button>
  <button class="btn btn-md v-filled sl spring" aria-label="Play"><span class="ms filled" aria-hidden="true">play_arrow</span></button>
  <button class="btn btn-md v-tonal sl spring" aria-label="Next"><span class="ms" aria-hidden="true">skip_next</span></button>
</div>

<!-- connected (segmented): the selected button becomes a pill -->
<div class="cgroup" role="group" aria-label="Range">
  <button class="sl spring" aria-pressed="true"><span class="ms sel" aria-hidden="true">check</span>Week</button>
  <button class="sl spring" aria-pressed="false">Month</button>
</div>
```

Sizes: `cgroup sm` (32) · default (40) · `cgroup md` (56). In the vanilla template, adding `data-single` makes a group single-select. It fires a `select` event and moves the `.ms.sel` check icon to the chosen button.

## Split button

```html
<div class="split">
  <button class="btn btn-sm v-filled lead sl spring">Share</button>
  <button class="btn btn-sm v-filled trail sl spring" aria-label="More share options" aria-expanded="false"><span class="ms" aria-hidden="true">keyboard_arrow_down</span></button>
</div>
```

Add `md` (`split md`) with `btn-md` buttons. When the trailing button has `aria-expanded="true"` it becomes a circle and the chevron flips.

## Menu

```html
<div class="menu" role="menu">
  <button role="menuitem" class="sl"><span class="ms" aria-hidden="true">edit</span>Rename</button>
  <hr role="separator" />
  <button role="menuitem" class="sl"><span class="ms" aria-hidden="true">delete</span>Delete</button>
</div>
```

`.open` shows it with a spring scale. Position it with `placeFloating()` (engine), or let `bindMenu()` (vanilla) or `<Menu>` (React) handle positioning and keyboard support.

## FAB and FAB menu

```html
<button class="fab sl spring" aria-label="Compose"><span class="ms" aria-hidden="true">edit</span></button>
<button class="fab tertiary ext sl spring"><span class="ms" aria-hidden="true">add</span><span class="fab-lab">New event</span></button>
<button class="fab lg sl spring" aria-label="Create"><span class="ms" aria-hidden="true">add</span></button>

<div class="fabmenu open">
  <button class="fab-item sl" style="--i:1"><span class="ms" aria-hidden="true">image</span>Photo</button>
  <button class="fab-item sl" style="--i:0"><span class="ms" aria-hidden="true">description</span>Doc</button>
</div>
```

`--i` staggers the items as they enter. A FAB with `aria-expanded="true"` turns round and switches to the primary color.

## Chips, pills, badges

```html
<button class="chip sl spring" aria-pressed="true"><span class="ms chk" aria-hidden="true">check</span>Vegan</button>
<span class="pill ok">Paid</span> <span class="pill warn">Pending</span> <span class="pill err">Refunded</span> <span class="pill idle">Draft</span>
<button class="ibtn" aria-label="Inbox, 4 unread"><span class="ms" aria-hidden="true">inbox</span><span class="badge" aria-hidden="true">4</span></button>
<span class="badge dot"></span>
```

## Selection controls

```html
<label class="sw"><input type="checkbox" role="switch" aria-label="Wi-Fi" checked /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label>

<label class="cb" aria-label="Select row"><input type="checkbox" /><span class="box"><span class="ms" aria-hidden="true">check</span></span></label>

<label class="rb"><input type="radio" name="plan" aria-label="Pro" /><span class="dot"></span></label>
```

The real `<input>` stays in the DOM (visually hidden), so forms, keyboard and screen readers all work natively.

## Text fields

```html
<label class="tf filled"><input placeholder=" " /><span>Full name</span></label>
<label class="tf outlined"><input placeholder=" " /><span>Email</span></label>

<!-- leading icon, error state + helper -->
<label class="tf filled has-icon tf-error">
  <span class="ms tf-icon" aria-hidden="true">mail</span>
  <input placeholder=" " aria-invalid="true" aria-describedby="email-err" /><span>Email</span>
</label>
<p id="email-err" class="tf-help err">Enter a valid email address</p>
```

The floating label needs `placeholder=" "` (a single space). Outlined fields cut their label out of the background: on non-surface backgrounds set `--tf-bg` to match. `textarea` and `select` work inside `.tf` too.

**Search bar:**

```html
<form role="search" class="search"><span class="ms" aria-hidden="true">search</span><input type="search" aria-label="Search" placeholder="Search…" /></form>
```

## Slider

```html
<div class="slider" style="--v:.4">
  <div class="sa"></div><div class="sh"></div><div class="si"></div><div class="lbl" aria-hidden="true">40</div>
  <input type="range" min="0" max="100" value="40" aria-label="Volume" />
</div>
```

`--v` (0–1) drives the visuals. Update it on `input` (the vanilla template does this globally). Add `xl` for a 40px track; an icon placed inside `.sa` shows in the track.

## Tabs

```html
<div class="tabs" role="tablist" aria-label="Sections">
  <button class="tab" role="tab" aria-selected="true" aria-controls="p1" id="t1"><span class="ms" aria-hidden="true">person</span>Profile</button>
  <button class="tab" role="tab" aria-selected="false" aria-controls="p2" id="t2" tabindex="-1">Billing</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1">…</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" hidden>…</div>
```

`tabs pill` is the expressive variant, where the selected tab gets a filled pill.

## Navigation

- **Rail:** `aside.rail[data-expanded]` containing `a.rail-i` > `span.ind` > icon, plus `span.lab`. Mark the current link with `aria-current="page"`. `data-expanded="true"` springs it from 96px to 260px wide and switches the items to horizontal pills. Inside it, `.fab .fab-lab` collapses and expands with the rail.
- **Bottom bar (mobile):** `a.nav-i` > `span.ind` + `span.lab`, with the same `aria-current`.
- **Drawer (modal):** `.drawer.open` with `a.drawer-i` items.
- **Floating toolbar:** `.toolbar` or `.toolbar.vibrant`.

## Lists, cards, accordion

```html
<div class="xlist">          <!-- segmented list: big outer corners, small inner ones -->
  <div class="bg-surface-container-lowest p-4">One</div>
  <div class="bg-surface-container-lowest p-4">Two</div>
</div>

<section class="card bg-surface-container-low p-7">…</section>

<div class="acc">
  <details><summary>Question <span class="ms chev" aria-hidden="true">expand_more</span></summary><div class="acc-body">Answer</div></details>
</div>
```

## Dialogs, sheets, snackbar, tooltips

```html
<div class="scrim open"></div>
<div class="dialog open" role="dialog" aria-modal="true" aria-labelledby="d-title"><h2 id="d-title" class="headline text-2xl">Title</h2>…</div>
<div class="sheet open" role="dialog" aria-modal="true" aria-label="Order details">…</div>
<div class="snack show" role="status">Saved <button>Undo</button></div>
```

Use `trapFocus()` from the engine while a dialog or sheet is open. The vanilla `openModal()` and React `<Dialog>` do this for you.

**Tooltips:** call `installTooltips()` once, then add attributes to any element:

```html
<button data-tip="Archive" aria-label="Archive">…</button>                          <!-- plain -->
<button data-tip-title="Auto-archive" data-tip="Moves read mail after 30 days">…</button> <!-- rich -->
<button data-tip="Below" data-tip-pos="bottom">…</button>
```

Tooltips appear on hover and on keyboard focus, and set `aria-describedby`.

## Chat bubbles

```html
<div class="bubble them" data-pos="first">Hey!</div>
<div class="bubble them" data-pos="last">Got a minute?</div>
<div class="bubble me">Sure 🌸</div>
<div class="typing" role="status" aria-label="Mira is typing"><i></i><i></i><i></i></div>
```

`data-pos` (`first` · `mid` · `last`) tightens the corners where consecutive messages touch.

## Shapes in markup

```html
<svg viewBox="0 0 48 48" class="w-12 h-12" aria-hidden="true"><path data-shape="flower8" fill="var(--md-tertiary)" /></svg>
<!-- d is filled in by shapePath('flower8'), or by hydrate() in the vanilla template -->

<!-- shape-masked image -->
<svg viewBox="0 0 1 1" class="w-24 h-24"><image href="/photo.jpg" width="1" height="1" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-cookie12)" /></svg>
```

`installClipPaths(defs)` registers `#clip-<shape>` for `cookie12 cookie9 cookie6 flower8 clover4 sunny squircle pentagon`.

Decoration helpers: `spin-slow`, `spin-rev` (continuous rotation) and `hover-twist` (rotates and scales on hover).
