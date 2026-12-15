# Templates

All three templates share the same shell (navigation rail, top bar, mobile drawer and bottom bar, Create FAB menu, snackbar) and all three import the design system from the `expressivetail` npm package (`@import "expressivetail";` in CSS, `import { … } from 'expressivetail'` in JS).

## Vanilla (`templates/vanilla`)

```
index.html            shell: rail, top bar, drawer, bottom nav, global dialog, live region, skip link
src/main.js           boot: theme, rail, drawer, menus, search, tooltips → startRouter()
src/style.css         @import tailwindcss + expressive.css, shell rules
src/lib/router.js     hash router (#/path?query), route table, focus + announce on navigation
src/lib/ui.js         shared helpers (below)
src/pages/*.js        one module per route (+ optional pages/<name>.css)
src/data/*.js         sample data per page; replace with API calls
```

### Routes

`#/` dashboard · `#/analytics` · `#/orders` · `#/products` · `#/customers` · `#/messages` · `#/calendar` · `#/tasks` · `#/components` · `#/settings` · `#/help` · `#/signin` (no shell) · anything else gives the 404 page.

Deep links the pages understand: `#/orders?q=…&status=refunded`, `#/orders?new=1`, `#/products?new=1`, `#/calendar?new=1`, `#/messages?c=<id>`, `#/settings?tab=billing`.

### Adding a page

1. Create `src/pages/reports.js`:

```js
import { pageHeader, hydrate, snack } from '../lib/ui.js';
import { wavyLinear } from 'expressivetail';

export const title = 'Reports';

export default function render(main, ctx) {
  main.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      ${pageHeader({ title: 'Reports', sub: 'Everything you exported', actions: '<button class="btn btn-sm v-filled sl spring" id="new">New</button>' })}
      <section class="card lg:col-span-12 bg-surface-container-low p-7">
        <svg id="bar" class="w-full h-4" role="progressbar" aria-label="Storage used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></svg>
      </section>
    </div>`;
  hydrate(main, ctx);                                   // draws [data-shape], starts [data-loader]
  const bar = wavyLinear(main.querySelector('#bar'), { value: 0.4 });
  ctx.cleanup(() => bar.destroy());                     // ALWAYS clean up animations/timers
  main.querySelector('#new').addEventListener('click', () => snack('Report queued'));
}
```

2. Register it in `src/lib/router.js`: `'/reports': () => import('../pages/reports.js'),`
3. Add a link to the rail in `index.html`: `<a href="#/reports" data-nav class="rail-i">…</a>`. The mobile drawer is built from the rail automatically, and `data-nav` gets `aria-current` for free.

**The page contract**

- `export const title` sets the document title and the screen-reader announcement.
- `render(main, ctx)` gets `ctx.cleanup(fn)`, `ctx.query` (URLSearchParams), `ctx.navigate(path)` and `ctx.path`.
- Put `data-page-title` on the h1 (`pageHeader()` does this) so focus lands there after navigation.
- Listeners on elements inside `main` disappear with the DOM. Anything on `window`/`document`, any interval, and any engine animation must go through `ctx.cleanup`.

### `lib/ui.js` helpers

| Helper | Purpose |
|---|---|
| `$`, `$$`, `esc`, `cssVar` | DOM query, HTML escaping, read a CSS variable |
| `pageHeader({ title, sub, actions, eyebrow })` | Standard page header markup |
| `hydrate(root, ctx)` | Draws `[data-shape]` paths and starts `[data-loader]` indicators (with cleanup) |
| `snack(text, actionLabel?, onAction?)` | Snackbar; pass an action for Undo |
| `announce(text)` | Polite screen-reader announcement |
| `bindMenu(trigger, menuEl, { placement, onOpen, onClose })` | Fixed-position menu with ARIA, arrow keys, Escape and focus return. Moves the menu to `<body>`, so remove it in `ctx.cleanup` |
| `openModal(el, { initial, onClose, returnFocus })` / `closeModal(el)` | Dialogs, sheets, drawer: scrim, focus trap, Escape, `inert` when closed. Elements with `[data-close]` close their modal |
| `selectTab(tabEl)` | Select a tab programmatically (arrow keys and clicks are handled globally) |
| `enter(el, i)` / `leave(el)` | Spring entrance / exit animations |
| `avatar(name, shape, tone)`, `shapeIcon(icon, shape, tone)` | Shape avatars and icons |
| `slider({...})`, `sw({...})`, `cb({...})` | Markup builders for slider, switch, checkbox |
| `money(v, decimals)`, `hashIndex(str, n)`, `TONE`, `TONES`, `SHAPES_CYCLE` | Small utilities |

Global behaviour, wired once in `main.js`: `[data-toggle]` flips `aria-pressed`; `[data-single] > button` makes single-select groups (fires `select`); `[role=tab]` handles clicks and arrow keys (fires `tabchange`); `.slider input` keeps `--v` in sync; `[data-snack="…"]` shows a snackbar; `[data-action="new-report"]` opens the report dialog; ⌘K / Ctrl+K focuses search.

### Build & deploy

`npm run build` writes a static site to `dist/`. Hash routing means no server rewrites are needed: GitHub Pages, Netlify, Cloudflare Pages and S3 all work as-is.

## React (`templates/react`)

```
src/main.tsx                 entry
src/App.tsx                  React Router: /signin outside the shell, every other route inside <AppShell> (lazy-loaded)
src/views/*.tsx              one component per page (Dashboard, Analytics, Orders, … SignIn, NotFound)
src/components/layout/       AppShell (rail, top bar, drawer, bottom nav, FAB, report dialog), TopBar, ShellContext
src/components/ui/           Button, IconButton, ButtonGroup, ConnectedGroup, SplitButton, Menu, MenuItem, FabMenu,
                             Chip, Switch, Checkbox, Slider, TextField, Shape, MorphShape, MorphPath,
                             LoadingIndicator, WavyLinear, WavyCircular, NavRail, RailItem, NavBar, NavBarItem,
                             Dialog, Sheet, Drawer, useModal, Tabs, TabPanel, PageHeader,
                             SnackbarProvider/useSnackbar, Avatar, StatusPill, Icon
src/components/<page>/       page-specific parts (orders, calendar, tasks, messages, showcase, settings…)
src/data/*.ts                sample data per page; replace with API calls
src/styles/*.css             page CSS (imported once from index.css)
src/nav.ts                   rail + drawer + bottom bar items and page titles
```

**Views never touch the router directly.** They call `useShell()`:

```tsx
import { useShell } from '../components/layout/ShellContext';
import { PageHeader, Button, useSnackbar } from '../components/ui';

export default function Reports() {
  const { params, navigate, announce } = useShell();   // params: URLSearchParams
  const snack = useSnackbar();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <PageHeader title="Reports" sub={`Filter: ${params.get('q') ?? 'none'}`}
        actions={<Button icon="add" onClick={() => snack('Report queued')}>New</Button>} />
      <Button variant="tonal" onClick={() => navigate('/orders?status=refunded')}>Refunds</Button>
    </div>
  );
}
```

That's what lets the same file run in React Router and in Next.js.

**Add a page:**
1. Create `src/views/Reports.tsx` (one `PageHeader`, so there's exactly one focusable h1).
2. Add it to the `views` map in `App.tsx`.
3. Add an entry to `src/nav.ts`.

**Rules that keep views Next-safe:** don't read `window`, `document`, `localStorage`, the current time or `Math.random()` while rendering. Do it in an effect, or gate on `useMounted()`. Every effect cleans up its timers, listeners and engine controllers.

## Next.js (`templates/next`)

```
src/app/layout.tsx           <html>, fonts, no-flash theme + reduce-motion script
src/app/(app)/layout.tsx     ClientShell → AppShell around every page
src/app/(app)/<route>/page.tsx   generated: renders the matching view, sets metadata.title
src/app/(app)/not-found.tsx  generated: in-shell 404
src/app/signin/page.tsx      generated: shell-less sign-in
src/app/_shell/ClientShell.tsx   binds AppShell to next/navigation (usePathname, useSearchParams, useRouter)
src/components, views, data, lib, styles, nav.ts   ← generated from templates/react by `npm run sync:next`
```

Inside this repo, don't edit the generated folders. Change the React template and run `npm run sync:next` from the root. The script adds `'use client'` and rewrites the route pages. In a project you scaffolded with `npm create expressivetail`, the files are yours, so edit them directly.

**Add a page** (in your own project): create `src/views/Reports.tsx` starting with `'use client'`, then add `src/app/(app)/reports/page.tsx`:

```tsx
import View from '@/views/Reports';
export const metadata = { title: 'Reports · Bloom Admin' };
export default function Page() { return <View />; }
```

and add it to `src/nav.ts`. Every page prerenders as static HTML. Deploy anywhere Next runs (Vercel, Netlify, Node).
