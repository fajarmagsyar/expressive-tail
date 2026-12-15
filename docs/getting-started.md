# Getting started

## Option A: start from a template (recommended)

```sh
npm create expressivetail@latest my-admin
# pick vanilla, react or next, or skip the prompt with:  -- --template vanilla
cd my-admin
npm install
npm run dev
```

Each template depends on the `expressivetail` package, so design-system fixes arrive with `npm update expressivetail`. Delete the pages you don't need and keep the rest.

| Template | Stack | Commands |
|---|---|---|
| `vanilla` | Vite 8 + Tailwind 4 + plain ES modules, hash router | `dev` · `build` · `preview` |
| `react` | Vite 8 + React 19 + TypeScript + React Router | `dev` · `build` · `preview` |
| `next` | Next.js 16 App Router + TypeScript + `@tailwindcss/postcss` | `dev` · `build` · `start` |

## Option B: add it to an existing Tailwind v4 project

### 1. Install

```sh
npm i expressivetail
```

### 2. Import the CSS after Tailwind

```css
/* src/app.css */
@import "tailwindcss";
@import "expressivetail";
```

The engine is the package's JS entry: `import { morph } from 'expressivetail'` (types included). No bundler? Use a CDN: `https://cdn.jsdelivr.net/npm/expressivetail/engine.js`.

That registers the color, radius and easing tokens as utilities and adds the component classes. The component classes sit in `@layer components`, so any Tailwind utility can override them, for example `class="btn btn-md v-filled rounded-none"`.

### 3. Load the fonts

Bloom uses **Roboto Flex**, whose variable width axis drives the emphasized display type, and **Material Symbols Rounded**, whose variable fill axis animates on selection. Put this in `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block" rel="stylesheet" />
```

`display=block` stops icon names flashing as text while the icon font loads. To self-host the fonts, download them and point `@font-face` at your copies. Both are under open licenses (OFL / Apache 2.0).

### 4. Dark mode without a flash

Dark mode is a `.dark` class on `<html>`. Set it before first paint with an inline script. It reads the same storage keys that `setTheme()` writes:

```html
<script>
  try {
    const t = localStorage.getItem('et-theme');
    if (t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
    if (localStorage.getItem('et-reduce-motion') === '1') document.documentElement.classList.add('reduce-motion');
  } catch {}
</script>
```

Toggle it from JS:

```js
import { setTheme } from 'expressivetail';
setTheme(!document.documentElement.classList.contains('dark')); // persists to localStorage
```

The `dark:` variant works too: `class="bg-white dark:bg-black"`.

### 5. Your first screen

```html
<section class="card bg-primary-container text-on-primary-container p-10">
  <h1 class="display text-6xl">Hello, Bloom.</h1>
  <p class="mt-4 text-lg opacity-80">Round, springy, expressive.</p>
  <div class="mt-8 flex gap-3">
    <button class="btn btn-lg v-filled sl spring"><span class="ms filled" aria-hidden="true">auto_awesome</span>Get started</button>
    <button class="btn btn-md v-tonal sl spring">Learn more</button>
  </div>
</section>
```

Press and hold the buttons: they morph from round to square while pressed. That's the core idea of the whole kit.

### 6. Add motion (optional)

```html
<svg viewBox="0 0 48 48" class="w-24 h-24"><path id="blob" fill="var(--md-primary)" /></svg>
<script type="module">
  import { morph } from 'https://cdn.jsdelivr.net/npm/expressivetail/engine.js';
  const m = morph(document.getElementById('blob'), { shape: 'cookie9' });
  setInterval(() => m.to(['flower8', 'clover4', 'sunny', 'cookie9'][Math.floor(Math.random() * 4)]), 1500);
</script>
```

## Contributing: keeping templates up to date

The repo is an npm workspace: run `npm install` at the root, and every template uses the local `packages/expressivetail` (the source of truth) through a symlink. The Next template's shared code is generated from the React template:

```sh
npm run sync:next   # copies React components/views/data/lib/styles into templates/next + regenerates routes
```

## Browser support

The kit targets current evergreen browsers (Chrome/Edge 120+, Safari 17.2+, Firefox 120+). It relies on CSS `linear()` easing, `color-mix()`, container queries and individual transform properties (`scale`, `rotate`, `translate`). The accordion's height animation uses `interpolate-size` and `::details-content`, and falls back to an instant open where they're unsupported.
