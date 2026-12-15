/* ════════════════════════════════════════════════════════════════════════
   expressivetail engine · framework-agnostic (plain ES module, no deps)

   - Shapes: every M3 Expressive shape is a polar function r(θ) sampled at N
     points, so any shape can morph smoothly into any other.
   - Springs: damped-harmonic springs (stiffness / damping ratio).
   - One shared requestAnimationFrame ticker drives every animation.
   - Helpers operate on plain SVG elements, so React/Vue/vanilla can all use
     them through refs.
   ════════════════════════════════════════════════════════════════════════ */

export const TAU = Math.PI * 2;
const N = 168;
const NS = 'http://www.w3.org/2000/svg';

const sup = (t, a, b, n) => Math.pow(Math.pow(Math.abs(Math.cos(t) / a), n) + Math.pow(Math.abs(Math.sin(t) / b), n), -1 / n);
const ell = (t, a, b) => (a * b) / Math.hypot(b * Math.cos(t), a * Math.sin(t));

/** Shape library — polar radius functions (θ = 0 points right, -π/2 is up). */
export const SHAPES = {
  circle: () => 1,
  cookie4: t => 1 + 0.12 * Math.cos(4 * t),
  cookie6: t => 1 + 0.085 * Math.cos(6 * t),
  cookie7: t => 1 + 0.075 * Math.cos(7 * (t + Math.PI / 2)),
  cookie9: t => 1 + 0.06 * Math.cos(9 * t),
  cookie12: t => 1 + 0.045 * Math.cos(12 * t),
  softBurst: t => 1 + 0.07 * Math.cos(10 * t),
  sunny: t => 1 + 0.04 * Math.cos(8 * t),
  pentagon: t => 1 + 0.075 * Math.cos(5 * (t + Math.PI / 2)),
  triangle: t => 1 + 0.13 * Math.cos(3 * (t + Math.PI / 2)),
  clover4: t => 0.7 + 0.3 * Math.pow(Math.abs(Math.cos(2 * t)), 0.55),
  clover8: t => 0.8 + 0.2 * Math.pow(Math.abs(Math.cos(4 * t)), 0.45),
  flower8: t => 0.78 + 0.22 * Math.pow(Math.abs(Math.cos(4 * t)), 0.6),
  burst12: t => 0.8 + 0.2 * Math.pow(1 - Math.abs(Math.sin(6 * t)), 1.6),
  squircle: t => sup(t, 1, 1, 4.2),
  pill: t => sup(t, 1, 0.58, 3.2),
  oval: t => ell(t - Math.PI / 4, 1, 0.7),
  gem: t => sup(t, 0.82, 1, 1.5),
  puffy: t => 1 + 0.05 * Math.cos(6 * t) + 0.025 * Math.cos(12 * t),
};
export const SHAPE_NAMES = Object.keys(SHAPES);

const cache = Object.create(null);
/** Normalised radius table (max = 1) for a shape. */
export function radii(name) {
  if (cache[name]) return cache[name];
  const f = SHAPES[name] || SHAPES.circle;
  const a = new Float32Array(N);
  let m = 0;
  for (let i = 0; i < N; i++) { const r = f((i / N) * TAU - Math.PI / 2); a[i] = r; if (r > m) m = r; }
  for (let i = 0; i < N; i++) a[i] /= m;
  return (cache[name] = a);
}

/** Build an SVG path `d` blending two radius tables. */
export function blendPath(ra, rb, e, cx, cy, R, rot = 0, prec = 2) {
  let d = '';
  for (let i = 0; i < N; i++) {
    const r = (ra[i] + (rb[i] - ra[i]) * e) * R;
    const th = (i / N) * TAU - Math.PI / 2 + rot;
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(prec) + ' ' + (cy + r * Math.sin(th)).toFixed(prec);
  }
  return d + 'Z';
}

/** Static path for a shape. Use cx=cy=r=0.5, prec=4 for objectBoundingBox clip paths. */
export function shapePath(name, cx = 24, cy = 24, r = 24, rot = 0, prec = 2) {
  const a = radii(name);
  return blendPath(a, a, 0, cx, cy, r, rot, prec);
}

const lerpR = (a, b, e) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = a[i] + (b[i] - a[i]) * e; return o; };

/* ═══════════════════════ springs ═══════════════════════ */
/** Underdamped spring → { T: settle seconds, f: progress(0..1) → value (may overshoot) } */
export function springFn(stiffness, dampingRatio) {
  const w = Math.sqrt(stiffness), z = Math.min(dampingRatio, 0.999), wd = w * Math.sqrt(1 - z * z);
  const T = -Math.log(0.002) / (z * w);
  return {
    T,
    f: p => {
      if (p >= 1) return 1;
      const t = p * T;
      return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
    },
  };
}
/** CSS `linear()` easing + duration for a spring. */
export function springCSS(stiffness, dampingRatio, samples = 40) {
  const s = springFn(stiffness, dampingRatio), pts = [];
  for (let i = 0; i <= samples; i++) pts.push(+s.f(i / samples).toFixed(3));
  pts[samples] = 1;
  return { easing: `linear(${pts.join(', ')})`, duration: Math.round(s.T * 1000) };
}
export const SPRING = springFn(800, 0.55);        // Bloom spatial default
export const SPRING_SLOW = springFn(300, 0.75);
const LOADER_SPRING = springFn(260, 0.6);

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══════════════════════ ticker ═══════════════════════ */
const subs = new Set();
let raf = 0;
function loop(now) { subs.forEach(fn => fn(now)); raf = subs.size ? requestAnimationFrame(loop) : 0; }
/** Run fn(now) every frame. Returns an unsubscribe function. */
export function onFrame(fn) {
  subs.add(fn);
  if (!raf && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(loop);
  return () => subs.delete(fn);
}

/** Animate a number with a spring. Returns cancel(). */
export function tween(from, to, onUpdate, spring = SPRING, onDone) {
  if (reducedMotion()) { onUpdate(to); onDone && onDone(); return () => {}; }
  const t0 = performance.now(), dur = spring.T * 1000;
  const off = onFrame(now => {
    const p = Math.min(1, (now - t0) / dur);
    onUpdate(from + (to - from) * spring.f(p));
    if (p >= 1) { off(); onDone && onDone(); }
  });
  return off;
}

/* ═══════════════════════ shape morph ═══════════════════════ */
/**
 * Morphable shape bound to an <path>.
 *   const m = morph(path, { shape: 'cookie9', cx: 24, cy: 24, r: 22 });
 *   m.to('flower8');
 */
export function morph(path, { shape = 'circle', cx = 24, cy = 24, r = 24, prec = 2, spring = SPRING } = {}) {
  let a = radii(shape), b = null, t0 = 0, dur = 0, off = null, name = shape;
  const draw = e => path.setAttribute('d', blendPath(a, b || a, e, cx, cy, r, 0, prec));
  draw(0);
  return {
    get shape() { return name; },
    to(next, sp = spring) {
      if (next === name && !b) return;
      if (b) a = lerpR(a, b, sp.f(Math.min(1, (performance.now() - t0) / dur)));
      b = radii(next); name = next;
      if (reducedMotion()) { a = b; b = null; draw(0); return; }
      t0 = performance.now(); dur = sp.T * 1000 * 1.4;
      off && off();
      off = onFrame(now => {
        const p = Math.min(1, (now - t0) / dur);
        draw(sp.f(p));
        if (p >= 1) { a = b; b = null; off(); off = null; }
      });
    },
    set(next) { off && off(); a = radii(next); b = null; name = next; draw(0); },
    destroy() { off && off(); },
  };
}

/* ═══════════════════════ loading indicator ═══════════════════════ */
export const LOADER_SEQUENCE = ['softBurst', 'cookie9', 'pentagon', 'pill', 'sunny', 'cookie4', 'oval'];
/** M3 Expressive loading indicator: morphs through shapes while rotating. Returns stop(). */
export function loadingIndicator(path, { cx = 24, cy = 24, r = 21, sequence = LOADER_SEQUENCE, offset = 0 } = {}) {
  let i = offset, t0 = performance.now();
  const dur = LOADER_SPRING.T * 1000;
  return onFrame(now => {
    let p = (now - t0) / dur;
    if (p >= 1) { i++; t0 = now; p = 0; }
    const e = LOADER_SPRING.f(p);
    const rot = now / 900 + ((i + e) * Math.PI) / 2;
    path.setAttribute('d', blendPath(radii(sequence[i % sequence.length]), radii(sequence[(i + 1) % sequence.length]), e, cx, cy, r, rot));
  });
}

/* ═══════════════════════ wavy progress ═══════════════════════ */
function ensurePaths(svg, n) {
  while (svg.childNodes.length < n) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round');
    svg.appendChild(p);
  }
  return svg.childNodes;
}
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Wavy linear progress drawn into an <svg> (give it a width and ~16px height).
 *   const w = wavyLinear(svg, { value: 0.4 }); w.set(0.8);   // spring-animated
 *   wavyLinear(svg, { indeterminate: true });
 */
export function wavyLinear(svg, { value = 0, indeterminate = false, amplitude = 3, wavelength = 36, stroke = 4, gap = 6,
  color = 'var(--md-primary)', track = 'var(--md-secondary-container)' } = {}) {
  let shown = value, cancel = null;
  const [act, trk, trk2] = ensurePaths(svg, 3);
  act.setAttribute('stroke', color); trk.setAttribute('stroke', track); trk2.setAttribute('stroke', track);
  [act, trk, trk2].forEach(p => p.setAttribute('stroke-width', stroke));
  const stop = onFrame(now => {
    const W = svg.clientWidth || 200, H = svg.clientHeight || 16, mid = H / 2, s2 = stroke / 2;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let a = s2, b;
    if (indeterminate) {
      const c = (now % 2000) / 2000;
      a = s2 + (W - stroke) * easeInOut(Math.max(0, c * 1.4 - 0.4));
      b = s2 + (W - stroke) * easeInOut(Math.min(1, c * 1.4));
    } else b = s2 + (W - stroke) * Math.max(0, Math.min(1, shown));
    const phase = -now / 160, ramp = Math.min(1, (b - a) / 40);
    let d = '';
    for (let x = a; x <= b; x += 2) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (mid + amplitude * ramp * Math.sin((TAU * x) / wavelength + phase)).toFixed(2);
    act.setAttribute('d', d || `M${a} ${mid}`);
    act.style.opacity = !indeterminate && shown <= 0.001 ? 0 : 1;
    const s1 = b + gap + stroke, e1 = W - s2, e2 = a - gap - stroke;
    trk.setAttribute('d', e1 > s1 ? `M${s1} ${mid}L${e1} ${mid}` : '');
    trk2.setAttribute('d', e2 > s2 ? `M${s2} ${mid}L${e2} ${mid}` : '');
  });
  return {
    set(v) { cancel && cancel(); cancel = tween(shown, v, x => (shown = x), SPRING_SLOW); },
    destroy() { stop(); cancel && cancel(); },
  };
}

/**
 * Wavy circular progress drawn into an <svg viewBox="0 0 48 48">.
 *   const c = wavyCircular(svg, { value: .72 }); c.set(.9);
 */
export function wavyCircular(svg, { value = 0, indeterminate = false, size = 48, radius, amplitude = 1.3, waves = 10, stroke = 4,
  color = 'var(--md-primary)', track = 'var(--md-secondary-container)' } = {}) {
  let shown = value, cancel = null;
  const c = size / 2, R = radius ?? c - stroke - amplitude - 0.5;
  const [trk, act] = ensurePaths(svg, 2);
  act.setAttribute('stroke', color); trk.setAttribute('stroke', track);
  [act, trk].forEach(p => p.setAttribute('stroke-width', stroke));
  const g = (stroke * 1.6) / R + 0.12;
  const stop = onFrame(now => {
    let s0 = -Math.PI / 2, sweep;
    if (indeterminate) { const k = (now % 1600) / 1600; sweep = TAU * (0.15 + 0.55 * Math.sin(k * Math.PI)); s0 += now / 260; }
    else sweep = TAU * Math.max(0.0001, Math.min(1, shown));
    let d = '';
    const steps = Math.max(8, Math.round(120 * sweep / TAU));
    for (let i = 0; i <= steps; i++) {
      const th = s0 + (sweep * i) / steps, r = R + amplitude * Math.sin(waves * th - now / 200);
      d += (i ? 'L' : 'M') + (c + r * Math.cos(th)).toFixed(2) + ' ' + (c + r * Math.sin(th)).toFixed(2);
    }
    act.setAttribute('d', d);
    const ts = s0 + sweep + g, te = s0 + TAU - g;
    let dt = '';
    if (te > ts) for (let i = 0; i <= 48; i++) { const th = ts + ((te - ts) * i) / 48; dt += (i ? 'L' : 'M') + (c + R * Math.cos(th)).toFixed(2) + ' ' + (c + R * Math.sin(th)).toFixed(2); }
    trk.setAttribute('d', dt);
  });
  return {
    set(v) { cancel && cancel(); cancel = tween(shown, v, x => (shown = x), SPRING_SLOW); },
    destroy() { stop(); cancel && cancel(); },
  };
}

/* ═══════════════════════ chart helpers ═══════════════════════ */
/** Smooth Catmull-Rom → cubic Bézier path through [[x,y], …]. */
export function smoothPath(pts, tension = 0.5) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2;
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}

/** Inject objectBoundingBox clip paths (#clip-<name>) into an SVG <defs>. */
export function installClipPaths(defs, names = ['cookie12', 'cookie9', 'cookie6', 'flower8', 'clover4', 'sunny', 'squircle', 'pentagon']) {
  names.forEach(n => {
    if (defs.querySelector('#clip-' + n)) return;
    const cp = document.createElementNS(NS, 'clipPath');
    cp.id = 'clip-' + n; cp.setAttribute('clipPathUnits', 'objectBoundingBox');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', shapePath(n, 0.5, 0.5, 0.5, 0, 4));
    cp.appendChild(p); defs.appendChild(cp);
  });
}

/* ═══════════════════════ theme ═══════════════════════ */
const THEME_KEY = 'et-theme';
export function initTheme(root = document.documentElement) {
  let t = null;
  try { t = localStorage.getItem(THEME_KEY); } catch {}
  const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', dark);
  return dark;
}
export function setTheme(dark, root = document.documentElement) {
  root.classList.toggle('dark', dark);
  try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch {}
  return dark;
}

/* ═══════════════════════ floating UI & a11y helpers ═══════════════════════ */
/**
 * Position a fixed element next to an anchor, flipping/clamping to stay on screen.
 * placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'right-start' | 'bottom' | 'top'
 */
export function placeFloating(el, anchor, { placement = 'bottom-end', offset = 8, margin = 8 } = {}) {
  const a = anchor.getBoundingClientRect();
  el.style.position = 'fixed'; el.style.right = 'auto'; el.style.bottom = 'auto';
  const w = el.offsetWidth, h = el.offsetHeight, vw = innerWidth, vh = innerHeight;
  let [side, align = 'center'] = placement.split('-');
  let x, y;
  if (side === 'right') { x = a.right + offset; y = align === 'start' ? a.top : a.bottom - h; if (x + w > vw - margin) x = a.left - w - offset; }
  else {
    y = side === 'top' ? a.top - h - offset : a.bottom + offset;
    if (side === 'bottom' && y + h > vh - margin && a.top - h - offset > margin) y = a.top - h - offset;
    if (side === 'top' && y < margin) y = a.bottom + offset;
    x = align === 'start' ? a.left : align === 'end' ? a.right - w : a.left + a.width / 2 - w / 2;
  }
  x = Math.max(margin, Math.min(x, vw - w - margin));
  y = Math.max(margin, Math.min(y, vh - h - margin));
  el.style.left = x + 'px'; el.style.top = y + 'px';
  el.style.transformOrigin = `${a.left + a.width / 2 - x}px ${y > a.top ? 0 : h}px`;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),summary';
/** Keep Tab focus inside `container`. Returns release(), which restores focus to the previous element. */
export function trapFocus(container, { initial } = {}) {
  const prev = document.activeElement;
  const items = () => [...container.querySelectorAll(FOCUSABLE)].filter(e => e.offsetParent !== null || e === document.activeElement);
  const onKey = e => {
    if (e.key !== 'Tab') return;
    const f = items(); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener('keydown', onKey);
  setTimeout(() => (initial || items()[0] || container).focus({ preventScroll: true }), 30);
  return () => { container.removeEventListener('keydown', onKey); prev && prev.focus && prev.focus({ preventScroll: true }); };
}

/**
 * Plain + rich tooltips for any element with [data-tip] (plain text) or
 * [data-tip-title]+[data-tip] (rich). Works on hover and keyboard focus, wires aria-describedby.
 */
export function installTooltips(root = document) {
  const tip = document.createElement('div');
  tip.className = 'tooltip fixed'; tip.id = 'et-tooltip'; tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);
  let cur = null, timer = 0;
  const show = el => {
    if (cur === el) return;
    hide(); cur = el;
    const rich = el.hasAttribute('data-tip-title');
    tip.className = 'tooltip fixed' + (rich ? ' rich' : '');
    tip.innerHTML = '';
    if (rich) { const t = document.createElement('span'); t.className = 'tt-title'; t.textContent = el.dataset.tipTitle; tip.appendChild(t); }
    tip.appendChild(document.createTextNode(el.dataset.tip));
    tip.style.translate = 'none';
    const pos = el.dataset.tipPos || (rich ? 'bottom-start' : 'top');
    placeFloating(tip, el, { placement: pos, offset: 8 });
    el.setAttribute('aria-describedby', tip.id);
    requestAnimationFrame(() => tip.classList.add('show'));
  };
  const hide = () => {
    clearTimeout(timer);
    if (cur) cur.removeAttribute('aria-describedby');
    cur = null; tip.classList.remove('show');
  };
  root.addEventListener('pointerover', e => {
    const el = e.target.closest('[data-tip]');
    if (!el) { if (cur && !e.target.closest('#et-tooltip')) hide(); return; }
    clearTimeout(timer); timer = setTimeout(() => show(el), cur ? 0 : 450);
  });
  root.addEventListener('pointerout', e => { if (!e.relatedTarget) hide(); });
  root.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); el && el.matches(':focus-visible') ? show(el) : hide(); });
  root.addEventListener('focusout', hide);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  root.addEventListener('pointerdown', hide);
  addEventListener('scroll', hide, { passive: true, capture: true });
  return tip;
}
