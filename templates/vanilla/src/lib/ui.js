// Shared UI helpers for every page: DOM shortcuts, snackbar, menus, dialogs,
// sheets, enter/leave animations, avatars, and "hydrate" for shapes/loaders.
import { shapePath, loadingIndicator, placeFloating, trapFocus, reducedMotion } from 'expressivetail';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const TONE = {
  primary: { fill: 'var(--md-primary-container)', ink: 'var(--md-on-primary-container)', strong: 'var(--md-primary)' },
  secondary: { fill: 'var(--md-secondary-container)', ink: 'var(--md-on-secondary-container)', strong: 'var(--md-secondary)' },
  tertiary: { fill: 'var(--md-tertiary-container)', ink: 'var(--md-on-tertiary-container)', strong: 'var(--md-tertiary)' },
  error: { fill: 'var(--md-error-container)', ink: 'var(--md-on-error-container)', strong: 'var(--md-error)' },
};
export const TONES = ['primary', 'tertiary', 'secondary'];
export const SHAPES_CYCLE = ['cookie9', 'flower8', 'clover4', 'sunny', 'pentagon', 'squircle', 'cookie6', 'burst12', 'softBurst', 'gem'];

export const initials = n => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
/** Shape avatar with initials. Decorative: pair it with visible name text. */
export const avatar = (name, shape = 'cookie9', tone = 'primary', cls = 'w-10 h-10') =>
  `<svg viewBox="0 0 48 48" class="${cls} flex-none hover-twist" aria-hidden="true"><path d="${shapePath(shape)}" fill="${TONE[tone].fill}"/><text x="24" y="29.5" text-anchor="middle" font-size="15" font-weight="760" fill="${TONE[tone].ink}">${esc(initials(name))}</text></svg>`;
/** Shape with a Material Symbol centred on it. */
export const shapeIcon = (icon, shape = 'cookie6', tone = 'primary', size = 40, iconSize = 20) =>
  `<span class="relative grid place-items-center flex-none" style="width:${size}px;height:${size}px" aria-hidden="true">
    <svg viewBox="0 0 48 48" class="absolute inset-0 w-full h-full"><path d="${shapePath(shape)}" fill="${TONE[tone].fill}"/></svg>
    <span class="ms filled relative" style="font-size:${iconSize}px;color:${TONE[tone].ink}">${icon}</span></span>`;
export const money = (v, d = 0) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const hashIndex = (str, n) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n; };

/* ───────────── motion ───────────── */
export function enter(el, i = 0, from = { opacity: 0, translate: '0 14px', scale: 0.96 }) {
  if (!el || reducedMotion()) return;
  el.animate([from, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 520, easing: cssVar('--sp'), delay: i * 35, fill: 'backwards' });
}
export function leave(el) {
  if (reducedMotion()) { el.remove(); return Promise.resolve(); }
  const a = el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
  return a.finished.then(() => el.remove());
}

/* ───────────── live region + snackbar ───────────── */
export function announce(msg) {
  const lr = $('#live'); if (!lr) return;
  lr.textContent = ''; setTimeout(() => (lr.textContent = msg), 50);
}
let snackTimer, snackAction = null;
export function snack(text, actionLabel = 'OK', onAction = null) {
  const el = $('#snack');
  $('#snackText').textContent = text;
  $('#snackBtn').textContent = actionLabel;
  snackAction = onAction;
  el.classList.add('show');
  clearTimeout(snackTimer);
  snackTimer = setTimeout(() => el.classList.remove('show'), onAction ? 5000 : 3200);
}
export function initSnackbar() {
  $('#snackBtn').addEventListener('click', () => { $('#snack').classList.remove('show'); snackAction && snackAction(); });
  document.addEventListener('click', e => { const t = e.target.closest('[data-snack]'); if (t) snack(t.dataset.snack); });
}

/* ───────────── menus (fixed-positioned so nothing can clip them) ───────────── */
let openMenu = null;
export function closeMenus(restoreFocus = false) {
  if (!openMenu) return;
  const { menu, trigger, onClose } = openMenu;
  menu.classList.remove('open');
  trigger.setAttribute('aria-expanded', 'false');
  onClose && onClose();
  if (restoreFocus) trigger.focus();
  openMenu = null;
}
/** Wire a trigger to a .menu / .fabmenu. Arrow keys move between items; Escape closes and returns focus. */
export function bindMenu(trigger, menu, { placement = 'bottom-end', onOpen, onClose } = {}) {
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  if (!menu.id) menu.id = 'menu-' + Math.random().toString(36).slice(2, 8);
  trigger.setAttribute('aria-controls', menu.id);
  menu.setAttribute('role', 'menu');
  if (menu.parentElement !== document.body) document.body.appendChild(menu); // escape clipping containers
  menu.classList.add('fixed');
  const items = () => $$('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], button, a', menu).filter(x => !x.disabled);
  items().forEach(i => { if (!i.getAttribute('role')) i.setAttribute('role', 'menuitem'); i.tabIndex = -1; });
  const open = (focusFirst = false) => {
    closeMenus();
    onOpen && onOpen();
    menu.classList.add('open');
    placeFloating(menu, trigger, { placement });
    trigger.setAttribute('aria-expanded', 'true');
    openMenu = { menu, trigger, onClose };
    if (focusFirst) setTimeout(() => items()[0]?.focus(), 30);
  };
  trigger.addEventListener('click', e => {
    e.stopPropagation();
    openMenu && openMenu.menu === menu ? closeMenus() : open(e.detail === 0); // keyboard click → focus first item
  });
  trigger.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
  if (menu._etBound) return { open, close: closeMenus, menu };
  menu._etBound = true;
  menu.addEventListener('keydown', e => {
    const list = items(), i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
    if (e.key === 'Home') { e.preventDefault(); list[0]?.focus(); }
    if (e.key === 'End') { e.preventDefault(); list[list.length - 1]?.focus(); }
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenus(true); }
  });
  menu.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[role^="menuitem"]') && !e.target.closest('[data-keep-open]')) setTimeout(() => closeMenus(true), 90); });
  return { open, close: closeMenus, menu };
}

/* ───────────── modal surfaces: dialog / sheet / drawer ───────────── */
const stack = [];
export function openModal(el, { onClose, initial, returnFocus } = {}) {
  const scrim = $('#scrim');
  closeMenus();
  el.classList.add('open'); scrim.classList.add('open');
  el.removeAttribute('inert');
  const release = trapFocus(el, { initial });
  stack.push({ el, release, onClose, returnFocus });
  document.body.style.overflow = 'hidden';
}
export function closeModal(el) {
  const i = stack.findIndex(s => s.el === (el || stack[stack.length - 1]?.el));
  if (i < 0) return;
  const [s] = stack.splice(i, 1);
  s.el.classList.remove('open');
  s.el.setAttribute('inert', '');
  if (!stack.length) { $('#scrim').classList.remove('open'); document.body.style.overflow = ''; }
  s.release(); s.onClose && s.onClose();
  if (s.returnFocus && s.returnFocus.isConnected) s.returnFocus.focus({ preventScroll: true });
}
export const modalOpen = () => stack.length > 0;
export function initModals() {
  $('#scrim').addEventListener('click', () => closeModal());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length && !openMenu) closeModal(); });
  document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) closeModal(c.closest('.dialog, .sheet, .drawer')); });
  $$('.dialog, .sheet, .drawer').forEach(m => m.setAttribute('inert', ''));
}

/* ───────────── generic control behaviour (delegated once) ───────────── */
export function initControls() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toggle]');
    if (t) { t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); t.dispatchEvent(new CustomEvent('toggle', { bubbles: true })); }
    const s = e.target.closest('[data-single] > button');
    if (s) {
      const g = s.parentElement;
      [...g.children].forEach(b => b.setAttribute('aria-pressed', b === s));
      const chk = g.querySelector(':scope > button > .ms.sel');
      if (chk) { chk.remove(); s.insertAdjacentHTML('afterbegin', '<span class="ms sel" aria-hidden="true">check</span>'); }
      g.dispatchEvent(new CustomEvent('select', { detail: s, bubbles: true }));
    }
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });
  // tabs: arrow-key roving focus
  document.addEventListener('keydown', e => {
    const tab = e.target.closest('[role="tab"]'); if (!tab) return;
    const tabs = $$('[role="tab"]', tab.closest('[role="tablist"]'));
    const i = tabs.indexOf(tab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const t = tabs[(next + tabs.length) % tabs.length]; t.focus(); selectTab(t);
  });
  document.addEventListener('input', e => {
    const s = e.target.closest('.slider'); if (!s || e.target.type !== 'range') return;
    const i = e.target, v = (i.value - (i.min || 0)) / ((i.max || 100) - (i.min || 0));
    s.style.setProperty('--v', v);
    const l = s.querySelector('.lbl'); if (l) l.textContent = i.dataset.prefix ? i.dataset.prefix + i.value : i.value;
  });
}
export function selectTab(tab) {
  const list = tab.closest('[role="tablist"]');
  $$('[role="tab"]', list).forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
  });
  list.dispatchEvent(new CustomEvent('tabchange', { detail: tab, bubbles: true }));
}

/* ───────────── per-page hydration ───────────── */
/** Draw [data-shape] paths, start [data-loader] indicators, register cleanups on ctx. */
export function hydrate(root, ctx) {
  $$('[data-shape]', root).forEach(p => p.setAttribute('d', shapePath(p.dataset.shape)));
  $$('[data-loader]', root).forEach(p => ctx.cleanup(loadingIndicator(p, { offset: +(p.dataset.offset || 0) })));
}

/** Standard page header. */
export const pageHeader = ({ title, sub = '', actions = '', eyebrow = '' }) => `
  <div class="col-span-full flex flex-wrap items-end justify-between gap-4 pt-2 pb-2">
    <div class="min-w-0">
      ${eyebrow ? `<div class="label-caps mb-2">${eyebrow}</div>` : ''}
      <h1 class="display text-[clamp(36px,4.4vw,60px)]" tabindex="-1" data-page-title>${title}</h1>
      ${sub ? `<p class="text-on-surface-variant mt-2">${sub}</p>` : ''}
    </div>
    ${actions ? `<div class="flex flex-wrap items-center gap-2">${actions}</div>` : ''}
  </div>`;

/** Slider markup. */
export const slider = ({ value = 40, min = 0, max = 100, label, xl = false, icon = '', prefix = '' }) => `
  <div class="slider${xl ? ' xl' : ''}" style="--v:${(value - min) / (max - min)}"><div class="sa">${icon ? `<span class="ms" aria-hidden="true">${icon}</span>` : ''}</div><div class="sh"></div><div class="si"></div><div class="lbl" aria-hidden="true">${prefix}${value}</div><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${esc(label)}" data-prefix="${prefix}" /></div>`;
export const sw = ({ checked = false, label, id = '' }) =>
  `<label class="sw"><input type="checkbox" role="switch" ${checked ? 'checked' : ''} ${id ? `id="${id}"` : ''} aria-label="${esc(label)}" /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label>`;
export const cb = ({ checked = false, label = '', attrs = '' }) =>
  `<label class="cb"${label ? ` aria-label="${esc(label)}"` : ''}><input type="checkbox" ${checked ? 'checked' : ''} ${attrs} /><span class="box"><span class="ms" aria-hidden="true">check</span></span></label>`;
