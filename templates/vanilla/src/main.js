import './style.css';
import { installClipPaths, installTooltips, setTheme, morph, shapePath } from 'expressivetail';
import { $, $$, initSnackbar, initModals, initControls, bindMenu, openModal, closeModal, snack } from './lib/ui.js';
import { startRouter, navigate } from './lib/router.js';

const root = document.documentElement;

/* static shapes in the shell, clip paths, tooltips, shared behaviour */
$$('[data-shape]').forEach(p => p.setAttribute('d', shapePath(p.dataset.shape)));
installClipPaths($('#clips'));
installTooltips();
initSnackbar();
initModals();
initControls();

/* theme */
const themeBtn = $('#themeBtn');
const syncTheme = () => {
  const dark = root.classList.contains('dark');
  themeBtn.firstElementChild.textContent = dark ? 'light_mode' : 'dark_mode';
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
};
themeBtn.addEventListener('click', () => { setTheme(!root.classList.contains('dark')); syncTheme(); });
syncTheme();

/* navigation rail */
const rail = $('#rail'), railToggle = $('#railToggle');
const setRail = open => {
  rail.dataset.expanded = open;
  railToggle.firstElementChild.textContent = open ? 'menu_open' : 'menu';
  railToggle.setAttribute('aria-label', open ? 'Collapse navigation' : 'Expand navigation');
  railToggle.setAttribute('aria-expanded', open);
  try { localStorage.setItem('et-rail', open ? '1' : '0'); } catch {}
};
try { setRail(localStorage.getItem('et-rail') === '1'); } catch { setRail(false); }
railToggle.addEventListener('click', () => setRail(rail.dataset.expanded !== 'true'));

/* mobile drawer — built from the rail links so there is one source of truth */
const drawer = $('#drawer'), drawerBtn = $('#drawerBtn');
$('#drawerNav').innerHTML = $$('#rail .rail-i').map(a => {
  const icon = a.querySelector('.ms').textContent, label = a.querySelector('.lab').textContent, count = a.querySelector('.count');
  return `<a href="${a.getAttribute('href')}" data-nav class="drawer-i sl"><span class="ms" aria-hidden="true">${icon}</span>${label}${count ? `<span class="count" aria-label="${count.getAttribute('aria-label')}">${count.textContent}</span>` : ''}</a>`;
}).join('');
drawerBtn.addEventListener('click', () => {
  drawerBtn.setAttribute('aria-expanded', 'true');
  openModal(drawer, { initial: drawer.querySelector('[aria-current="page"]'), onClose: () => drawerBtn.setAttribute('aria-expanded', 'false') });
});
drawer.addEventListener('click', e => { if (e.target.closest('a[data-nav]')) closeModal(drawer); });

/* menus */
bindMenu($('#notifBtn'), $('#notifMenu'));
bindMenu($('#avatarBtn'), $('#avatarMenu'));
const createMenu = $('#createMenu');
const fabHooks = fab => ({
  onOpen: () => {
    fab.querySelector('.ms').textContent = 'close';
    createMenu.style.alignItems = fab.id === 'mobileFab' ? 'flex-end' : 'flex-start';
    $$('.fab-item', createMenu).forEach(i => (i.style.transformOrigin = fab.id === 'mobileFab' ? 'right center' : 'left center'));
  },
  onClose: () => (fab.querySelector('.ms').textContent = 'edit'),
});
bindMenu($('#railFab'), createMenu, { placement: 'bottom-start', ...fabHooks($('#railFab')) });
bindMenu($('#mobileFab'), createMenu, { placement: 'top-end', ...fabHooks($('#mobileFab')) });

/* global "new report" dialog */
const dlg = $('#reportDialog');
const dlgShape = morph($('#dlgShape'), { shape: 'circle', r: 24 });
document.addEventListener('click', e => {
  if (!e.target.closest('[data-action="new-report"]')) return;
  e.stopPropagation();
  openModal(dlg, { initial: dlg.querySelector('input') });
  dlgShape.set('circle');
  setTimeout(() => dlgShape.to(['flower8', 'cookie12', 'clover4', 'softBurst', 'sunny'][Math.floor(Math.random() * 5)]), 120);
});
$('#reportForm').addEventListener('submit', e => { e.preventDefault(); closeModal(dlg); snack('Report queued. We’ll email you when it’s ready'); });

/* search */
$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#search').value.trim();
  navigate('/orders' + (q ? '?q=' + encodeURIComponent(q) : ''));
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#search').focus(); }
});

/* skip link must not change the hash route */
$('#skipLink').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });

startRouter();
