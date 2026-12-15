# Engine API

`engine.js` is a single dependency-free ES module (~17 kB unminified, ~6 kB gzipped), with types in `engine.d.ts`. Everything runs on **one shared `requestAnimationFrame` loop**. Every animation helper returns a function or controller to stop it: **call it when the element goes away** (React effect cleanup, page change), or the loop keeps running.

```js
import { morph, loadingIndicator, wavyLinear, wavyCircular, shapePath, installTooltips } from 'expressivetail';
```

## Shapes

Every shape is a polar function `r(θ)` sampled at 168 points, so **any shape can morph into any other**.

`circle cookie4 cookie6 cookie7 cookie9 cookie12 softBurst sunny pentagon triangle clover4 clover8 flower8 burst12 squircle pill oval gem puffy`

| Function | Returns | Notes |
|---|---|---|
| `shapePath(name, cx=24, cy=24, r=24, rot=0, prec=2)` | SVG path `d` | Static shape. Use `(name, .5, .5, .5, 0, 4)` for `objectBoundingBox` clip paths |
| `morph(pathEl, { shape, cx, cy, r, prec, spring })` | `{ shape, to(name), set(name), destroy() }` | `to()` springs to the new shape, even mid-animation; `set()` jumps |
| `installClipPaths(defsEl, names?)` | — | Adds `<clipPath id="clip-NAME">` entries |
| `SHAPES`, `SHAPE_NAMES`, `radii(name)`, `blendPath(...)` | — | Low-level: build your own shapes or blends |

**Add your own shape** by adding a polar function to `SHAPES`:

```js
import { SHAPES } from 'expressivetail';
SHAPES.star5 = t => 0.75 + 0.25 * Math.cos(5 * (t + Math.PI / 2));
```

## Springs & tweening

| Function | Returns |
|---|---|
| `springFn(stiffness, dampingRatio)` | `{ T, f(p) }`: settle time in seconds and the curve (it overshoots) |
| `springCSS(stiffness, dampingRatio, samples=40)` | `{ easing: 'linear(…)', duration: ms }` for CSS or WAAPI |
| `SPRING` (800/0.55), `SPRING_SLOW` (300/0.75) | Presets matching `--sp` and `--sp-slow` |
| `tween(from, to, onUpdate, spring?, onDone?)` | `cancel()`. Animates a number (count-ups, progress) |
| `onFrame(fn)` | `unsubscribe()`. Hooks into the shared rAF loop |
| `reducedMotion()` | `boolean`. Every helper above already respects it |

```js
const { easing, duration } = springCSS(600, 0.5);
el.animate([{ scale: 0.8 }, { scale: 1 }], { easing, duration });
```

## Progress & loading

```js
const stop = loadingIndicator(pathEl, { cx: 24, cy: 24, r: 21, offset: 0 }); // morphs through LOADER_SEQUENCE while spinning

const bar = wavyLinear(svgEl, { value: 0.3, amplitude: 3, wavelength: 36, stroke: 4, color, track });
bar.set(0.8);            // springs to the new value
wavyLinear(svgEl, { indeterminate: true });

const ring = wavyCircular(svgEl /* viewBox="0 0 48 48" */, { value: 0.72, stroke: 4, waves: 10 });
ring.set(1);
ring.destroy();
```

Give `wavyLinear` an `<svg>` with a CSS width and height (for example `class="w-full h-4"`); it redraws to its own size every frame. For accessibility, put `role="progressbar"` with `aria-valuenow`/`min`/`max` and a label on that `<svg>` yourself.

## Charts

`smoothPath([[x, y], …], tension = 0.5)` returns a smooth Catmull-Rom → Bézier path for line and area charts.

## Floating UI & accessibility

| Function | Purpose |
|---|---|
| `placeFloating(el, anchor, { placement, offset, margin })` | Positions a fixed element next to its anchor, flipping and clamping to stay on screen. Placements: `bottom-start` `bottom-end` `bottom` `top-start` `top-end` `top` `right-start` `right-end` |
| `trapFocus(container, { initial })` | Keeps Tab inside the container. Returns `release()`, which restores focus to wherever it was before |
| `installTooltips(root = document)` | Turns on `[data-tip]` / `[data-tip-title]` tooltips (hover, keyboard focus, Escape) |

## Theme

| Function | Purpose |
|---|---|
| `initTheme(root?)` | Applies the saved theme, or the OS preference. Returns `isDark` |
| `setTheme(dark, root?)` | Sets and persists the theme (`localStorage['et-theme']`) |

## Using it from React

Wrap each helper in an effect and return its cleanup:

```tsx
function Blob({ shape }: { shape: ShapeName }) {
  const ref = useRef<SVGPathElement>(null);
  const ctl = useRef<MorphController>();
  useEffect(() => { ctl.current = morph(ref.current!, { shape }); return () => ctl.current?.destroy(); }, []);
  useEffect(() => { ctl.current?.to(shape); }, [shape]);
  return <svg viewBox="0 0 48 48"><path ref={ref} fill="var(--md-primary)" /></svg>;
}
```

The React and Next templates already ship these wrappers as `MorphShape`, `LoadingIndicator`, `WavyLinear` and `WavyCircular`.
