# Expressive Tail

**Material 3 Expressive**-inspired design system for **Tailwind CSS v4**, in the *Bloom* style:
violet and pink, round to the extreme, physical spring motion, and morphing shapes everywhere.

```
packages/
  expressivetail/         ← the npm package, source of truth (framework-agnostic)
    expressive.css        Tailwind v4 @theme → M3 role tokens, light + dark, component classes
    engine.js             shape morphing, springs, loading indicator, wavy progress, tooltips, focus trap
    engine.d.ts           TypeScript types for engine.js
  create-expressivetail/  `npm create expressivetail` CLI (bundles templates/ when packed)
templates/                each depends on the `expressivetail` package
  vanilla/                Vite + plain JS: 13-page admin
  react/                  Vite + React 19 + TS: 13-page admin (source for the Next views)
  next/                   Next.js 16 App Router + TS: 13-page admin (shared code generated from react/)
samples/index.html        the original 3-direction exploration (Bloom was chosen)
scripts/sync-next.mjs     copies React components/views/data into the Next template + generates routes
scripts/audit/            headless-Chromium audit: console errors, clipping, a11y
```

## Pages (every template)

All three templates have the same 13 pages. Vanilla uses hash routes (`#/orders`); React and Next use real paths (`/orders`).

| Route | What's there |
|---|---|
| `#/` Dashboard | greeting hero with morphing shapes, quarterly goal ring, KPIs, revenue chart, traffic donut, orders with bulk actions, team, system health, tasks, live activity, top products |
| `#/analytics` | range switcher, KPI tiles, area chart (keyboard-explorable + sr-only table), devices, funnel, busiest-hours heatmap, top pages, countries |
| `#/orders` | filters/search/sort/pagination, bulk toolbar with undo, order detail side sheet with status stepper, new-order dialog (`?new=1`, `?q=`, `?status=`) |
| `#/products` | category chips, sort menu, grid/list, shape-morphing product art, add-product dialog |
| `#/customers` | stat rings, segments, grid/list, profile side sheet |
| `#/messages` | 3-pane chat: grouped bubbles, typing indicator, auto-replies, mic→send morph |
| `#/calendar` | month / week / agenda, mini calendar, calendar filters, create/edit/delete events |
| `#/tasks` | kanban with pointer drag & drop and Alt+arrow keyboard moves, detail sheet |
| `#/components` | the full UI kit with live demos and "Copy HTML" on every section |
| `#/settings` | profile (avatar shape picker), notifications, appearance (theme, reduce motion), security, billing |
| `#/help` | searchable FAQ accordion, topics, contact, keyboard shortcuts |
| `#/signin` | shell-less sign-in / sign-up with validation |
| anything else | 404 |

### Accessibility

Skip link · landmarks · focus moves to each page's heading on navigation and the change is announced · menus with arrow-key navigation and Escape · focus-trapped dialogs/sheets/drawer that restore focus · roving tabs · every icon button has a label and a tooltip (hover *and* keyboard focus) · charts expose values to screen readers · `prefers-reduced-motion` plus an in-app Reduce motion switch.

## Install

```sh
npm i expressivetail              # tokens + components + engine
npm create expressivetail@latest  # scaffold a full admin app
```

```css
@import "tailwindcss";
@import "expressivetail";
```

## Documentation

Full guides live in [`docs/`](./docs/README.md): getting started, theming, components, engine API, templates and accessibility.

## Run a template

This repo is an npm workspace. Install once at the root, and the templates use the local `packages/expressivetail` through a symlink, so edits to the CSS or engine show up immediately:

```sh
npm install            # at the repo root
cd templates/vanilla   # or react / next
npm run dev
```

After changing anything shared in the React template (`src/components`, `src/views`, `src/data`, `src/lib`, `src/styles`, `src/nav.ts`), run `npm run sync:next` to regenerate the Next template's copy.

## Using the tokens

Every Tailwind color and radius utility maps onto an M3 role:

```html
<div class="card bg-primary-container text-on-primary-container p-8">
  <h2 class="display text-6xl">Hello.</h2>
  <button class="btn btn-md v-filled sl spring">Do the thing</button>
</div>
```

| Kind | Utilities / classes |
|---|---|
| Color roles | `primary` `secondary` `tertiary` `error` (+ `on-*`, `*-container`, `on-*-container`), `surface`, `surface-container-{lowest,low,,high,highest}`, `on-surface(-variant)`, `outline(-variant)`, `inverse-*` |
| Shape | `rounded-{xs,sm,md,lg,xl,2xl}` (8 → 56px), `.card` (44px) |
| Motion | `ease-spring`, `ease-spring-fast`, `ease-spring-slow`; `.spring` = spring on geometry + linear on color |
| Type | `.display` (emphasized, wide), `.headline`, `.label-caps` |
| Dark mode | add `.dark` to `<html>` (`dark:` variant included) |

### Components (CSS classes)

`btn` (`btn-xs…btn-xl`, `v-filled|tonal|tertiary|outlined|text|elevated|toggle|standard`) · `ibtn` (`narrow|wide|md`) ·
`sgroup` (press-to-grow) · `cgroup` (connected, `sm|md`) · `split` · `menu` · `chip` · `pill` (`ok|warn|err|idle`) · `badge` ·
`sw` (switch) · `cb` (checkbox) · `tf` (`filled|outlined`) · `search` · `slider` (`xl`) · `fab` / `fabmenu` / `fab-item` ·
`rail` / `rail-i` · `nav-i` · `toolbar` (`vibrant`) · `xlist` · `dialog` / `scrim` · `snack` · `tooltip` · `sl` (state layer).

Shape morph: buttons are round at rest, square when selected (`aria-pressed="true"`), and tighter while pressed.

### Engine (JS)

```js
import { morph, loadingIndicator, wavyLinear, wavyCircular, shapePath, installClipPaths } from 'expressivetail';

const m = morph(pathEl, { shape: 'cookie9', cx: 24, cy: 24, r: 22 });
m.to('flower8');                                // spring morph between any two shapes

loadingIndicator(pathEl);                       // M3E morphing loader
const p = wavyLinear(svgEl, { value: .3 }); p.set(.8);
wavyCircular(svgEl, { indeterminate: true });
```

Shapes: `circle cookie4 cookie6 cookie7 cookie9 cookie12 softBurst sunny pentagon triangle clover4 clover8 flower8 burst12 squircle pill oval gem puffy`.

Fonts: Roboto Flex (variable `wdth` axis for emphasized type) and Material Symbols Rounded (variable `FILL`), both from Google Fonts.

## License

MIT. Not affiliated with or endorsed by Google; "Material Design" is a trademark of Google LLC.
