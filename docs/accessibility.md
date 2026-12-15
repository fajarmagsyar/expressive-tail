# Accessibility

Expressive doesn't have to mean inaccessible. The kit is built so that **correct ARIA is what drives the visuals**: a toggle only looks selected when `aria-pressed="true"` is set. Here's what you get and what to keep doing.

## Built in

| Area | What's done |
|---|---|
| Structure | Skip link, `header`/`nav`/`main` landmarks, one `h1` per page |
| Navigation | `aria-current="page"` on active links; focus moves to the page heading after navigation and the change is announced in a polite live region |
| Menus | `aria-haspopup`/`aria-expanded`/`aria-controls`, `role=menu`/`menuitem`, ↑ ↓ Home End, Escape and Tab close and return focus |
| Modals | `role=dialog` + `aria-modal`, focus trap, Escape, focus restored to the opener; closed modals are `inert` |
| Tabs | `role=tablist/tab/tabpanel`, roving tabindex, ← → Home End |
| Controls | Native inputs under every switch, checkbox, radio and slider, so labels, forms and keyboard work by default |
| Icon buttons | `aria-label` on every one, plus a tooltip that also appears on keyboard focus (`aria-describedby`) |
| Charts | Bars are focusable buttons with value labels; rings and bars use `role=progressbar` with values; complex charts include a screen-reader-only table |
| Drag and drop | Kanban has a full keyboard alternative (Alt + arrows, plus a "Move to…" menu) with announcements |
| Color | Material role pairs (`X` / `on-X`) give AA contrast for text in light and dark |
| Motion | `prefers-reduced-motion` and the in-app **Reduce motion** setting both make springs instant and stop decorative spins |
| Focus | A 3px `secondary` focus ring on `:focus-visible` everywhere |

## Rules when you extend it

1. **Decorative icons and shapes get `aria-hidden="true"`.** Icon-only buttons get an `aria-label` (and ideally a `data-tip`).
2. **Use real elements.** `<button>` for actions, `<a href>` for navigation, `<input>` inside custom controls. Never a clickable `<div>`.
3. **Set state with ARIA, not classes:** `aria-pressed`, `aria-expanded`, `aria-selected`, `aria-current`, `aria-invalid`.
4. **Information shown only through color or shape needs text.** For a status dot or a trend arrow, add an `sr-only` word ("online", "down").
5. **Content that changes without a user action** (live feeds, chat replies, async results) goes through `announce()` or an `aria-live` region.
6. **Clean up** focus traps and listeners when a view unmounts (`ctx.cleanup` in vanilla, effect cleanup in React).
7. **Text must never be cut off.** Use `min-w-0` + `truncate` in flex rows, and container-query sizes (`text-[clamp(…,16cqi,…)]`) for big numbers.

## Checking

`scripts/audit/audit.sh <base-url>` (headless Chromium over the DevTools protocol; pass `http://localhost:4173/#` for vanilla, `http://localhost:3000` for React/Next) tests every route at 360/1024/1440px for:

- console errors
- clipped or overflowing text and elements leaving the viewport
- interactive elements without an accessible name
- duplicate IDs
- a missing page `h1`

Before a release, also test by hand with a keyboard only, with VoiceOver or NVDA on one page of each type, and at 200% browser zoom.
