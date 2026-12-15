(() => {
  const out = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) out.push('PAGE horizontal overflow ' + document.documentElement.scrollWidth + '>' + vw);
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (el.classList.contains('sr-only') || cs.display === 'none' || cs.visibility === 'hidden' || el.closest('svg')) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    // text overflowing its own box
    if ((el.scrollWidth > el.clientWidth + 2) && cs.overflowX !== 'visible' && !['auto','scroll'].includes(cs.overflowX) && !cs.textOverflow.includes('ellipsis') && el.children.length < 6 && el.clientWidth > 0)
      out.push('CLIP ' + el.tagName + '.' + [...el.classList].slice(0,4).join('.') + ' "' + el.textContent.trim().slice(0,30) + '" ' + el.scrollWidth + '>' + el.clientWidth);
    // element sticking out of viewport horizontally
    if ((r.right > vw + 1 || r.left < -1) && cs.position !== 'fixed' && !el.closest('.menu:not(.open), .fabmenu:not(.open), .dialog:not(.open), .snack, .tooltip'))
      out.push('OUT ' + el.tagName + '.' + [...el.classList].slice(0,3).join('.') + ' "' + el.textContent.trim().slice(0,24) + '" ' + Math.round(r.left) + '..' + Math.round(r.right));
  });
  return [...new Set(out)].slice(0, 25);
})()
