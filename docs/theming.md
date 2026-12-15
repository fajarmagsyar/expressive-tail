# Theming & tokens

Every token is a CSS custom property on `:root`, with a `.dark` override. Tailwind utilities point at those properties through `@theme inline`. So when you change a variable, every utility and component follows, with no rebuild needed for runtime changes.

## Color roles

These are the Material 3 color roles. Use them in **pairs**: a container color with its matching `on-` color guarantees readable contrast in both light and dark.

| Role | Utility examples | Use for |
|---|---|---|
| `primary` / `on-primary` | `bg-primary text-on-primary` | Key actions, active states, the hero number |
| `primary-container` / `on-primary-container` | `bg-primary-container text-on-primary-container` | Hero cards, FABs, highlighted surfaces |
| `secondary` / `secondary-container` (+ `on-`) | `bg-secondary-container` | Tonal buttons, selected chips, nav indicators |
| `tertiary` / `tertiary-container` (+ `on-`) | `bg-tertiary-container` | Accent/contrast moments, warnings that aren't errors |
| `error` / `error-container` (+ `on-`) | `text-error` | Errors, destructive actions |
| `surface`, `surface-dim` | `bg-surface` | Page background |
| `surface-container-{lowest,low,,high,highest}` | `bg-surface-container-low` | Cards and layered surfaces, from lowest to highest emphasis |
| `on-surface`, `on-surface-variant` | `text-on-surface-variant` | Body text, secondary text |
| `outline`, `outline-variant` | `border-outline-variant` | Borders, dividers |
| `inverse-surface`, `inverse-on-surface`, `inverse-primary` | `bg-inverse-surface` | Snackbars, tooltips |

Opacity modifiers work as usual: `bg-primary/10`, `bg-current/12`.

## Rebranding (changing the palette)

1. Generate a scheme from your brand color with the [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) or `@material/material-color-utilities`.
2. In `expressive.css`, replace the `--md-*` values in `:root` (light) and `.dark` (dark).
3. That's it: utilities, components, charts and shapes all read these variables.

Example: a teal brand.

```css
:root {
  --md-primary: #006A6A; --md-on-primary: #FFFFFF;
  --md-primary-container: #6FF7F6; --md-on-primary-container: #002020;
  /* …rest of the roles… */
}
.dark {
  --md-primary: #4CDADA; --md-on-primary: #003737;
  /* … */
}
```

You can also scope a palette to part of the page. The variables cascade, so set them on any element:

```html
<section style="--md-primary:#B5246E; --md-on-primary:#fff">…pink buttons in here…</section>
```

## Shape

| Token | Bloom value | Utility |
|---|---|---|
| `--r-xs` | 8px | `rounded-xs` |
| `--r-sm` | 16px | `rounded-sm` |
| `--r-md` | 24px | `rounded-md` |
| `--r-lg` | 32px | `rounded-lg` |
| `--r-xl` | 44px | `rounded-xl` |
| `--r-2xl` | 56px | `rounded-2xl` |
| `--card-r` | 44px | `.card` |
| `--chip-r`, `--tf-r`, `--fab-r` | 16 / 20 / 20px | chips, text fields, FAB |
| `--k` | 1.25 | multiplier for "square" and "pressed" button corners |

Lower `--k` to make pressed and selected states sharper, or raise it to keep them softer.

> Bloom overrides Tailwind's default `rounded-sm…2xl` scale with these much rounder values. Use arbitrary values (`rounded-[6px]`) when you need a small radius.

## Typography

| Class | What it does |
|---|---|
| `.display` | Emphasized display: Roboto Flex at width 112, weight 720, tight tracking. Pair it with a size: `display text-6xl` or `display text-[clamp(36px,5vw,84px)]` |
| `.headline` | Card and section titles (width 106, weight 620) |
| `.label-caps` | Small uppercase overline labels |

The variables are `--d-wdth`, `--d-wght`, `--d-track`, `--h-wdth` and `--h-wght`. For numbers that must never overflow their card, use container-query sizes: put `@container` on the card and `text-[clamp(28px,16cqi,46px)]` on the number.

## Motion

Motion uses physical springs, worked out ahead of time as CSS `linear()` curves:

| Token | Spring (stiffness / damping ratio) | Duration var | Utility | Use for |
|---|---|---|---|---|
| `--sp` | 800 / 0.55 (bouncy) | `--sd` 400ms | `ease-spring` | Most shape and size changes |
| `--sp-fast` | 1600 / 0.8 | `--sd-fast` 200ms | `ease-spring-fast` | Small, quick feedback |
| `--sp-slow` | 300 / 0.75 | `--sd-slow` 480ms | `ease-spring-slow` | Large surfaces: sheets, drawer, rail |

`.spring` is the shortcut: it applies the spring to geometry (radius, size, transforms, flex-grow, padding) and a plain ease to colors, so colors never overshoot.

```html
<div class="spring hover:rounded-2xl hover:scale-105">…</div>
<div class="transition-[rotate] duration-(--sd-slow) ease-spring-slow hover:rotate-90">…</div>
```

To make your own spring, call `springCSS(stiffness, dampingRatio)` from the engine. It returns `{ easing, duration }` for CSS or the Web Animations API.

**Reduced motion:** `prefers-reduced-motion: reduce` and the `html.reduce-motion` class both set every duration to 1ms, so springs finish instantly and the decorative spins stop.
