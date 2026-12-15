(() => {
  const out = [];
  const name = el => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const lb = el.getAttribute('aria-labelledby'); if (lb) return lb.split(' ').map(i => document.getElementById(i)?.textContent || '').join(' ').trim();
    if (el.labels && el.labels.length) return [...el.labels].map(l => l.getAttribute('aria-label') || l.textContent).join(' ').trim();
    const c = el.closest('label'); if (c) return c.getAttribute('aria-label') || c.textContent.trim();
    if (el.title) return el.title;
    if (el.placeholder) return el.placeholder;
    const clone = el.cloneNode(true); clone.querySelectorAll('[aria-hidden="true"], .ms').forEach(n => n.remove());
    return clone.textContent.trim();
  };
  document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=menuitem], [role=switch]').forEach(el => {
    if (el.closest('[inert]') || el.closest('[aria-hidden="true"]')) return;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    if (!name(el)) out.push('NONAME ' + el.tagName + '.' + [...el.classList].slice(0, 3).join('.') + ' ' + el.outerHTML.slice(0, 90));
  });
  const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1);
  Object.entries(ids).filter(([, n]) => n > 1).forEach(([id]) => out.push('DUPID ' + id));
  if (!document.querySelector('main h1, main [data-page-title]')) out.push('NO H1');
  return [...new Set(out)].slice(0, 15);
})()
