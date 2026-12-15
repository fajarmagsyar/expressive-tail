// Tiny hash router: #/path?query. Each page module exports `title` and a default
// render(main, ctx). ctx.cleanup(fn) registers teardown for timers/animations.
import { $, $$, announce, closeMenus, closeModal, modalOpen, enter } from './ui.js';

export const routes = {
  '/': () => import('../pages/dashboard.js'),
  '/analytics': () => import('../pages/analytics.js'),
  '/orders': () => import('../pages/orders.js'),
  '/products': () => import('../pages/products.js'),
  '/customers': () => import('../pages/customers.js'),
  '/messages': () => import('../pages/messages.js'),
  '/calendar': () => import('../pages/calendar.js'),
  '/tasks': () => import('../pages/tasks.js'),
  '/components': () => import('../pages/components.js'),
  '/settings': () => import('../pages/settings.js'),
  '/help': () => import('../pages/help.js'),
  '/signin': () => import('../pages/signin.js'),
};
const SHELLLESS = new Set(['/signin']);

let cleanups = [];
let first = true;
export const currentPath = () => (location.hash.slice(1).split('?')[0] || '/').replace(/\/+$/, '') || '/';
export const query = () => new URLSearchParams(location.hash.split('?')[1] || '');
export const navigate = path => { location.hash = path; };

async function render() {
  const path = currentPath();
  const main = $('#main');
  cleanups.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  cleanups = [];
  closeMenus();
  while (modalOpen()) closeModal();

  let mod;
  try { mod = await (routes[path] || (() => import('../pages/notfound.js')))(); }
  catch (e) { console.error(e); mod = await import('../pages/notfound.js'); }
  if (path !== currentPath()) return; // navigated again while loading

  document.body.classList.toggle('no-shell', SHELLLESS.has(path));
  main.innerHTML = '';
  main.dataset.page = path;
  const ctx = { cleanup: fn => fn && cleanups.push(fn), query: query(), navigate, path };
  mod.default(main, ctx);
  document.title = `${mod.title} · Bloom Admin`;

  // nav state everywhere (rail, drawer, bottom bar)
  $$('[data-nav]').forEach(a => {
    const on = a.getAttribute('href') === '#' + path || (path === '/' && a.getAttribute('href') === '#/');
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });

  if (!first) {
    scrollTo({ top: 0 });
    const h = main.querySelector('[data-page-title]') || main;
    h.focus({ preventScroll: true });
    announce(`${mod.title} page loaded`);
    enter(main, 0, { opacity: 0, translate: '0 18px', scale: 0.99 });
  }
  first = false;
}

export function startRouter() {
  addEventListener('hashchange', render);
  render();
}
