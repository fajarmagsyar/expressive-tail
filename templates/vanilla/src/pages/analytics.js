import { shapePath, smoothPath, wavyLinear, tween, SPRING_SLOW } from 'expressivetail';
import { $, $$, TONE, pageHeader, hydrate, enter } from '../lib/ui.js';

export const title = 'Analytics';

/* deterministic pseudo-random data per range */
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const RANGES = {
  '7d': { n: 7, label: 'last 7 days', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], scale: 1 },
  '30d': { n: 30, label: 'last 30 days', labels: Array.from({ length: 30 }, (_, i) => `Nov ${i + 16 > 30 ? i - 14 : i + 16}`), scale: 4.2 },
  '90d': { n: 13, label: 'last 90 days', labels: Array.from({ length: 13 }, (_, i) => `W${i + 1}`), scale: 12 },
  '12m': { n: 12, label: 'last 12 months', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], scale: 50 },
};
function dataFor(range) {
  const R = RANGES[range], r = rng(range.length * 977 + R.n * 31);
  const visitors = [], buyers = [];
  let v = 4.2 * R.scale;
  for (let i = 0; i < R.n; i++) {
    v = Math.max(1.5 * R.scale, v + (r() - 0.42) * 1.4 * R.scale);
    visitors.push(+v.toFixed(1));
    buyers.push(+(v * (0.28 + r() * 0.12)).toFixed(1));
  }
  const sum = a => a.reduce((x, y) => x + y, 0);
  const tv = sum(visitors), tb = sum(buyers);
  return {
    ...R, visitors, buyers,
    kpis: [
      { label: 'Visitors', value: tv, unit: 'k', dec: 1, delta: +(r() * 18 - 3).toFixed(1), icon: 'visibility', shape: 'cookie9', tone: 'primary' },
      { label: 'Engaged', value: tb, unit: 'k', dec: 1, delta: +(r() * 14 - 2).toFixed(1), icon: 'touch_app', shape: 'flower8', tone: 'tertiary' },
      { label: 'Avg. session', value: 3 + r() * 2, unit: 'm', dec: 1, delta: +(r() * 10 - 4).toFixed(1), icon: 'timer', shape: 'clover4', tone: 'secondary' },
      { label: 'Bounce rate', value: 28 + r() * 12, unit: '%', dec: 1, delta: -(r() * 6).toFixed(1), icon: 'logout', shape: 'sunny', tone: 'primary', inverse: true },
    ],
    devices: [
      { label: 'Mobile', icon: 'smartphone', value: Math.round(52 + r() * 10) },
      { label: 'Desktop', icon: 'computer', value: Math.round(28 + r() * 8) },
      { label: 'Tablet', icon: 'tablet', value: Math.round(6 + r() * 5) },
      { label: 'Other', icon: 'devices_other', value: Math.round(1 + r() * 3) },
    ],
    funnel: (() => { let x = tv * 1000; return ['Visited store', 'Viewed product', 'Added to cart', 'Checkout', 'Purchased'].map((label, i) => { if (i) x *= 0.42 + r() * 0.3; return { label, value: Math.round(x) }; }); })(),
    heat: Array.from({ length: 7 }, (_, d) => Array.from({ length: 12 }, (_, h) => {
      const peak = Math.exp(-((h - 7) ** 2) / 10) + (d >= 5 ? 0.25 : 0);
      return Math.min(1, Math.max(0.04, peak * (0.6 + r() * 0.5)));
    })),
    pages: [
      { path: '/products/aurora-desk-lamp', views: Math.round(9800 * R.scale / 4 + r() * 900) },
      { path: '/collections/holiday', views: Math.round(7600 * R.scale / 4 + r() * 800) },
      { path: '/', views: Math.round(6900 * R.scale / 4 + r() * 700) },
      { path: '/products/petal-lounge-chair', views: Math.round(4100 * R.scale / 4 + r() * 600) },
      { path: '/blog/styling-small-spaces', views: Math.round(2600 * R.scale / 4 + r() * 500) },
    ].sort((a, b) => b.views - a.views),
    countries: [
      { name: 'United States', value: 38, shape: 'cookie9', tone: 'primary' },
      { name: 'Germany', value: 17, shape: 'flower8', tone: 'tertiary' },
      { name: 'United Kingdom', value: 14, shape: 'clover4', tone: 'secondary' },
      { name: 'Japan', value: 11, shape: 'sunny', tone: 'primary' },
      { name: 'Brazil', value: 8, shape: 'pentagon', tone: 'tertiary' },
      { name: 'Other', value: 12, shape: 'squircle', tone: 'secondary' },
    ].map(c => ({ ...c, value: Math.max(2, Math.round(c.value + (r() - 0.5) * 4)) })),
  };
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['0', '2', '4', '6', '8', '10', '12', '14', '16', '18', '20', '22'];

const HTML = `
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
  ${pageHeader({
    title: 'Analytics',
    sub: 'How people find, browse and buy from your store · <span id="anRange">last 7 days</span>',
    actions: `
      <div class="w-8 h-8 opacity-0 transition-opacity" id="anLoader" role="status" aria-label="Loading"><svg viewBox="0 0 48 48" class="w-8 h-8" aria-hidden="true"><path data-loader fill="var(--md-primary)"/></svg></div>
      <div class="cgroup" id="anRangeGroup" data-single role="group" aria-label="Date range">
        <button class="sl spring" aria-pressed="true" data-range="7d"><span class="ms sel" aria-hidden="true">check</span>7D</button>
        <button class="sl spring" aria-pressed="false" data-range="30d">30D</button>
        <button class="sl spring" aria-pressed="false" data-range="90d">90D</button>
        <button class="sl spring" aria-pressed="false" data-range="12m">12M</button>
      </div>`,
  })}

  <div id="anKpis" class="contents"></div>

  <section class="card sm:col-span-2 lg:col-span-8 bg-surface-container-low p-5 sm:p-7 flex flex-col" aria-labelledby="anTrafficH">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id="anTrafficH" class="headline text-2xl">Visitors & engaged</h2><p class="text-sm text-on-surface-variant mt-1">Thousands of unique sessions</p></div>
      <div class="flex items-center gap-4 text-sm" aria-hidden="true">
        <span class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-primary"></span>Visitors</span>
        <span class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-tertiary"></span>Engaged</span>
      </div>
    </div>
    <div class="relative mt-5 h-[300px]" id="anChartWrap">
      <svg id="anChart" class="absolute inset-0 w-full h-full overflow-visible" role="img"></svg>
      <div id="anTip" class="tooltip"></div>
    </div>
    <div id="anXLabels" class="flex justify-between text-xs text-on-surface-variant mt-2 px-1" aria-hidden="true"></div>
    <table class="sr-only" id="anTable"><caption>Visitors and engaged sessions by period</caption><thead><tr><th scope="col">Period</th><th scope="col">Visitors (k)</th><th scope="col">Engaged (k)</th></tr></thead><tbody></tbody></table>
  </section>

  <section class="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-5 sm:p-7 flex flex-col" aria-labelledby="anDevH">
    <h2 id="anDevH" class="headline text-2xl">Devices</h2>
    <p class="text-sm text-on-surface-variant mt-1">Share of sessions</p>
    <div id="anDevices" class="flex flex-col gap-4 mt-6 flex-1 justify-center"></div>
  </section>

  <section class="card sm:col-span-2 lg:col-span-7 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anFunH">
    <div class="flex flex-wrap items-baseline justify-between gap-2"><h2 id="anFunH" class="headline text-2xl">Conversion funnel</h2><span class="text-sm text-on-surface-variant" id="anFunRate"></span></div>
    <ol id="anFunnel" class="flex flex-col items-center gap-2 mt-6"></ol>
  </section>

  <section class="card sm:col-span-2 lg:col-span-5 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anHeatH">
    <h2 id="anHeatH" class="headline text-2xl">Busiest hours</h2>
    <p class="text-sm text-on-surface-variant mt-1">Orders by weekday and hour</p>
    <div class="mt-5 overflow-x-auto">
      <table id="anHeat" class="w-full border-separate" style="border-spacing:4px">
        <caption class="sr-only">Order intensity by weekday (rows) and hour (columns), 0 to 100</caption>
        <thead><tr><td></td>${HOURS.map(h => `<th scope="col" class="text-[11px] font-medium text-on-surface-variant pb-1">${h}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="flex items-center gap-2 mt-4 text-xs text-on-surface-variant" aria-hidden="true">
      <span>Quiet</span>${[0.08, 0.3, 0.55, 0.8, 1].map(o => `<span class="w-5 h-5 rounded-[6px]" style="background:color-mix(in srgb, var(--md-primary) ${o * 100}%, var(--md-surface-container-highest))"></span>`).join('')}<span>Busy</span>
    </div>
  </section>

  <section class="card sm:col-span-2 lg:col-span-7 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anPagesH">
    <h2 id="anPagesH" class="headline text-2xl mb-5">Top pages</h2>
    <ol id="anPages" class="xlist"></ol>
  </section>

  <section class="card sm:col-span-2 lg:col-span-5 bg-surface-container-low p-5 sm:p-7" aria-labelledby="anCountryH">
    <h2 id="anCountryH" class="headline text-2xl mb-5">Top countries</h2>
    <ul id="anCountries" class="flex flex-col gap-3"></ul>
  </section>
</div>`;

export default function render(main, ctx) {
  main.innerHTML = HTML;
  hydrate(main, ctx);
  const q = s => $(s, main);
  const later = (fn, ms) => { const t = setTimeout(fn, ms); ctx.cleanup(() => clearTimeout(t)); };
  let waves = [];
  const killWaves = () => { waves.forEach(w => w.destroy()); waves = []; };
  ctx.cleanup(killWaves);
  let data;

  /* KPIs */
  function renderKpis() {
    q('#anKpis').innerHTML = data.kpis.map((k, i) => {
      const good = k.inverse ? k.delta <= 0 : k.delta >= 0;
      return `
      <section class="card lg:col-span-3 bg-surface-container-low p-5 flex items-center gap-4 @container ${i === 0 ? 'bg-primary-container! text-on-primary-container' : ''}" aria-label="${k.label}">
        <span class="relative w-14 h-14 grid place-items-center flex-none" aria-hidden="true">
          <svg viewBox="0 0 48 48" class="absolute inset-0 w-14 h-14 hover-twist"><path d="${shapePath(k.shape)}" fill="${TONE[k.tone].strong}"/></svg>
          <span class="ms filled relative text-[24px]" style="color:var(--md-on-${k.tone})">${k.icon}</span>
        </span>
        <div class="min-w-0">
          <h2 class="text-sm font-semibold opacity-80 truncate">${k.label}</h2>
          <div class="display text-[clamp(26px,14cqi,36px)] tabular-nums whitespace-nowrap" data-v="${k.value}" data-dec="${k.dec}" data-unit="${k.unit}">0</div>
          <div class="text-xs font-semibold mt-1 ${good ? 'text-primary' : 'text-error'}"><span class="ms text-[16px] align-[-3px]" aria-hidden="true">${k.delta >= 0 ? 'arrow_upward' : 'arrow_downward'}</span><span class="sr-only">${k.delta >= 0 ? 'up' : 'down'}</span>${Math.abs(k.delta)}% vs previous</div>
        </div>
      </section>`;
    }).join('');
    $$('[data-v]', q('#anKpis')).forEach((el, i) => {
      const dec = +el.dataset.dec, unit = el.dataset.unit;
      enter(el.closest('section'), i);
      ctx.cleanup(tween(0, +el.dataset.v, x => (el.textContent = x.toFixed(dec) + unit), SPRING_SLOW));
    });
  }

  /* area chart */
  const svg = q('#anChart'), wrap = q('#anChartWrap'), tip = q('#anTip');
  let pts = { a: [], b: [] }, max = 1;
  function drawChart(animate = true) {
    const W = wrap.clientWidth, H = wrap.clientHeight, pad = 8;
    if (!W) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    max = Math.max(...data.visitors) * 1.15;
    const n = data.visitors.length;
    const X = i => pad + (i / (n - 1)) * (W - pad * 2);
    const Y = v => H - (v / max) * (H - 10);
    pts.a = data.visitors.map((v, i) => [X(i), Y(v)]);
    pts.b = data.buyers.map((v, i) => [X(i), Y(v)]);
    const area = p => `${smoothPath(p)} L${p[p.length - 1][0]},${H} L${p[0][0]},${H} Z`;
    svg.setAttribute('aria-label', `Area chart, ${data.label}. Visitors peak at ${Math.max(...data.visitors)}k. Full values in the table below.`);
    svg.innerHTML = `
      <defs>
        <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--md-primary)" stop-opacity=".35"/><stop offset="1" stop-color="var(--md-primary)" stop-opacity="0"/></linearGradient>
        <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--md-tertiary)" stop-opacity=".35"/><stop offset="1" stop-color="var(--md-tertiary)" stop-opacity="0"/></linearGradient>
        <clipPath id="anReveal"><rect x="0" y="0" width="${animate ? 0 : W}" height="${H}"/></clipPath>
      </defs>
      ${[0.25, 0.5, 0.75, 1].map(f => `<line x1="0" x2="${W}" y1="${H - f * (H - 10)}" y2="${H - f * (H - 10)}" stroke="var(--md-outline-variant)" stroke-dasharray="3 6"/>`).join('')}
      <g clip-path="url(#anReveal)">
        <path d="${area(pts.a)}" fill="url(#gA)"/>
        <path d="${area(pts.b)}" fill="url(#gB)"/>
        <path d="${smoothPath(pts.a)}" fill="none" stroke="var(--md-primary)" stroke-width="4" stroke-linecap="round"/>
        <path d="${smoothPath(pts.b)}" fill="none" stroke="var(--md-tertiary)" stroke-width="4" stroke-linecap="round"/>
      </g>
      <line id="anCross" y1="0" y2="${H}" stroke="var(--md-on-surface-variant)" stroke-width="1.5" stroke-dasharray="4 4" opacity="0"/>
      <circle id="anDotA" r="7" fill="var(--md-primary)" stroke="var(--md-surface-container-low)" stroke-width="3" opacity="0"/>
      <circle id="anDotB" r="7" fill="var(--md-tertiary)" stroke="var(--md-surface-container-low)" stroke-width="3" opacity="0"/>`;
    if (animate) {
      const rect = svg.querySelector('#anReveal rect');
      ctx.cleanup(tween(0, W, x => rect.setAttribute('width', Math.max(0, x)), SPRING_SLOW));
    }
    // x labels (thinned)
    const step = Math.ceil(n / 8);
    q('#anXLabels').innerHTML = data.labels.map((l, i) => (i % step === 0 || i === n - 1) ? `<span>${l}</span>` : '').join('');
    q('#anTable tbody').innerHTML = data.labels.map((l, i) => `<tr><th scope="row">${l}</th><td>${data.visitors[i]}</td><td>${data.buyers[i]}</td></tr>`).join('');
  }
  const hover = i => {
    const cross = svg.querySelector('#anCross'), a = svg.querySelector('#anDotA'), b = svg.querySelector('#anDotB');
    if (i == null || !cross) { tip.classList.remove('show'); [cross, a, b].forEach(e => e && e.setAttribute('opacity', 0)); return; }
    const [x, ya] = pts.a[i], yb = pts.b[i][1];
    cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('opacity', 0.6);
    a.setAttribute('cx', x); a.setAttribute('cy', ya); a.setAttribute('opacity', 1);
    b.setAttribute('cx', x); b.setAttribute('cy', yb); b.setAttribute('opacity', 1);
    tip.innerHTML = `${data.labels[i]} · <b>${data.visitors[i]}k</b> visitors · <b>${data.buyers[i]}k</b> engaged`;
    tip.style.left = x + 'px'; tip.style.top = ya + 'px';
    tip.classList.add('show');
  };
  const idxAt = clientX => {
    const r = wrap.getBoundingClientRect(), x = clientX - r.left;
    let best = 0, d = Infinity;
    pts.a.forEach((p, i) => { const dd = Math.abs(p[0] - x); if (dd < d) { d = dd; best = i; } });
    return best;
  };
  wrap.addEventListener('pointermove', e => hover(idxAt(e.clientX)));
  wrap.addEventListener('pointerleave', () => hover(null));
  // keyboard: chart wrapper is focusable; arrows walk the points
  wrap.tabIndex = 0; wrap.setAttribute('aria-describedby', 'anTable');
  wrap.setAttribute('aria-label', 'Chart: use left and right arrow keys to read values');
  let ki = -1;
  wrap.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const n = pts.a.length;
    ki = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : Math.max(0, Math.min(n - 1, ki + (e.key === 'ArrowRight' ? 1 : -1)));
    hover(ki);
    q('#anLive').textContent = `${data.labels[ki]}: ${data.visitors[ki]} thousand visitors, ${data.buyers[ki]} thousand engaged`;
  });
  wrap.addEventListener('blur', () => { hover(null); ki = -1; });
  wrap.insertAdjacentHTML('beforeend', '<div id="anLive" class="sr-only" aria-live="polite"></div>');

  /* devices */
  function renderDevices() {
    const tones = ['primary', 'tertiary', 'secondary', 'secondary'];
    q('#anDevices').innerHTML = data.devices.map((d, i) => `
      <div>
        <div class="flex items-center gap-2 mb-2 text-sm"><span class="ms text-[20px] text-on-surface-variant" aria-hidden="true">${d.icon}</span><span class="font-semibold flex-1" id="dev${i}">${d.label}</span><span class="font-bold tabular-nums">${d.value}%</span></div>
        <div class="h-4 rounded-full bg-surface-container-highest overflow-hidden" role="progressbar" aria-labelledby="dev${i}" aria-valuenow="${d.value}" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full rounded-full spring" style="width:0%; background:${TONE[tones[i]].strong}; transition-duration:var(--sd-slow); transition-delay:${i * 60}ms" data-w="${d.value}"></div>
        </div>
      </div>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]', q('#anDevices')).forEach(b => (b.style.width = b.dataset.w + '%'))));
  }

  /* funnel */
  function renderFunnel() {
    const top = data.funnel[0].value, shapes = ['primary', 'primary', 'tertiary', 'tertiary', 'secondary'];
    q('#anFunRate').textContent = `${((data.funnel[4].value / top) * 100).toFixed(1)}% overall conversion`;
    q('#anFunnel').innerHTML = data.funnel.map((f, i) => {
      const w = 34 + (f.value / top) * 66;
      const drop = i ? Math.round((1 - f.value / data.funnel[i - 1].value) * 100) : 0;
      const strong = i < 2;
      return `
      <li class="w-full flex flex-col items-center">
        ${i ? `<div class="text-xs font-semibold text-on-surface-variant py-0.5" aria-hidden="true"><span class="ms text-[14px] align-[-2px]">south</span> −${drop}%</div>` : ''}
        <div class="funnel-step spring h-14 rounded-full flex items-center justify-between gap-3 px-5 min-w-0 @container"
          style="width:0%; background:${strong ? TONE[shapes[i]].strong : TONE[shapes[i]].fill}; color:${strong ? `var(--md-on-${shapes[i]})` : TONE[shapes[i]].ink}; transition-duration:var(--sd-slow); transition-delay:${i * 70}ms" data-w="${w}">
          <span class="font-semibold truncate text-sm">${f.label}</span>
          <span class="font-bold tabular-nums whitespace-nowrap">${f.value.toLocaleString()}</span>
        </div>
        <span class="sr-only">${i ? `, ${drop}% drop-off from previous step` : ''}</span>
      </li>`;
    }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.funnel-step', main).forEach(b => (b.style.width = b.dataset.w + '%'))));
  }

  /* heatmap */
  function renderHeat() {
    q('#anHeat tbody').innerHTML = data.heat.map((row, d) => `<tr><th scope="row" class="text-xs font-semibold text-on-surface-variant pr-1 text-left">${DAYS[d]}</th>${row.map((v, h) => `
      <td class="p-0"><div class="heat-cell aspect-square min-w-[14px] rounded-[30%] spring hover:scale-110" style="background:color-mix(in srgb, var(--md-primary) ${Math.round(v * 100)}%, var(--md-surface-container-highest)); transition-delay:${(d * 12 + h) * 6}ms" data-tip="${DAYS[d]} ${HOURS[h]}:00 · ${Math.round(v * 100)}" tabindex="-1"><span class="sr-only">${Math.round(v * 100)}</span></div></td>`).join('')}</tr>`).join('');
    $$('.heat-cell', main).forEach((c, i) => enter(c, Math.floor(i / 12), { opacity: 0, scale: 0.3 }));
  }

  /* top pages */
  function renderPages() {
    const top = Math.max(...data.pages.map(p => p.views));
    killWaves();
    q('#anPages').innerHTML = data.pages.map((p, i) => `
      <li class="flex items-center gap-4 px-4 py-3 bg-surface-container-lowest">
        <span class="display text-2xl w-7 text-primary" aria-hidden="true">${i + 1}</span>
        <div class="flex-1 min-w-0">
          <div class="flex items-baseline justify-between gap-3"><span class="font-medium truncate" id="pg${i}">${p.path}</span><span class="font-bold tabular-nums text-sm whitespace-nowrap">${p.views.toLocaleString()}<span class="sr-only"> views</span></span></div>
          <svg class="w-full h-4 block mt-1" data-pw="${p.views / top}" role="progressbar" aria-labelledby="pg${i}" aria-valuenow="${Math.round((p.views / top) * 100)}" aria-valuemin="0" aria-valuemax="100"></svg>
        </div>
      </li>`).join('');
    $$('[data-pw]', main).forEach((s, i) => {
      const w = wavyLinear(s, { value: 0, amplitude: 2, wavelength: 26, color: i === 0 ? 'var(--md-tertiary)' : 'var(--md-primary)' });
      waves.push(w);
      later(() => w.set(+s.dataset.pw), 150 + i * 80);
    });
  }

  /* countries */
  function renderCountries() {
    const top = Math.max(...data.countries.map(c => c.value));
    q('#anCountries').innerHTML = data.countries.map(c => `
      <li class="flex items-center gap-3">
        <svg viewBox="0 0 48 48" class="w-9 h-9 flex-none hover-twist" aria-hidden="true"><path d="${shapePath(c.shape)}" fill="${TONE[c.tone].strong}"/></svg>
        <div class="flex-1 min-w-0">
          <div class="flex justify-between gap-2 text-sm"><span class="font-semibold truncate">${c.name}</span><span class="font-bold tabular-nums">${c.value}%</span></div>
          <div class="h-2 mt-1.5 rounded-full bg-surface-container-highest overflow-hidden" aria-hidden="true"><div class="h-full rounded-full spring" style="width:0; background:${TONE[c.tone].strong}; transition-duration:var(--sd-slow)" data-w="${(c.value / top) * 100}"></div></div>
        </div>
      </li>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]', q('#anCountries')).forEach(b => (b.style.width = b.dataset.w + '%'))));
  }

  function renderAll(range, animate = true) {
    data = dataFor(range);
    q('#anRange').textContent = data.label;
    renderKpis(); drawChart(animate); renderDevices(); renderFunnel(); renderHeat(); renderPages(); renderCountries();
  }

  const loader = q('#anLoader');
  q('#anRangeGroup').addEventListener('select', e => {
    loader.style.opacity = 1;
    later(() => { renderAll(e.detail.dataset.range); loader.style.opacity = 0; }, 420);
  });
  renderAll('7d');
  let rt;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => drawChart(false), 120); };
  addEventListener('resize', onResize);
  ctx.cleanup(() => { removeEventListener('resize', onResize); clearTimeout(rt); });
}
