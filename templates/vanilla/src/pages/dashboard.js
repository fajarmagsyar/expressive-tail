import { shapePath, morph, wavyLinear, wavyCircular, smoothPath, tween, SPRING_SLOW } from 'expressivetail';
import { $, $$, cssVar, TONE, avatar, money, enter, leave, snack, hydrate } from '../lib/ui.js';
import * as D from '../data/dashboard.js';

export const title = 'Dashboard';

const HTML = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">

        <!-- Hero / greeting -->
        <section class="card sm:col-span-2 lg:col-span-8 bg-primary-container text-on-primary-container relative overflow-hidden p-8 sm:p-10 min-h-[380px] grid md:grid-cols-[1.4fr_1fr] gap-6">
          <div class="relative z-10 flex flex-col justify-between gap-8">
            <div>
              <span class="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-on-primary-container/10 text-sm font-semibold"><span class="ms filled text-[18px]" aria-hidden="true">calendar_today</span><span id="today">Tuesday, Dec 15</span></span>
              <h1 class="display mt-5" tabindex="-1" data-page-title style="font-size: clamp(44px, 5.4vw, 84px)"><span id="greeting">Good morning</span>,<br/>Rae.</h1>
              <p class="mt-5 max-w-md text-lg opacity-80">Revenue is up <b>12.4%</b> this week. <b>6 orders</b> need your attention before the holiday cut-off.</p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <button class="btn btn-lg v-filled sl spring" data-action="new-report"><span class="ms filled" aria-hidden="true">auto_awesome</span>New report</button>
              <button class="btn btn-md v-tonal sl spring" data-snack="Exporting CSV…"><span class="ms" aria-hidden="true">download</span>Export</button>
            </div>
          </div>
          <div class="relative hidden sm:block min-h-[240px] cursor-pointer @container" id="heroArt" aria-hidden="true">
            <svg viewBox="0 0 400 400" class="absolute inset-0 w-full h-full overflow-visible">
              <g class="spin-slow"><path id="hero0" fill="var(--md-primary)"/></g>
              <g class="spin-rev"><path id="hero1" fill="var(--md-tertiary)"/></g>
              <g class="spin-slow"><path id="hero2" fill="var(--md-on-primary-container)"/></g>
            </svg>
            <div class="absolute grid place-items-center text-on-primary" style="left:57.5%; top:42.5%; translate:-50% -50%">
              <div class="display text-[clamp(28px,15cqi,56px)] leading-none">+12%</div>
              <div class="text-sm font-semibold opacity-80 mt-1">vs last week</div>
            </div>
          </div>
        </section>

        <!-- Quarterly goal -->
        <section class="card sm:col-span-2 lg:col-span-4 bg-tertiary-container text-on-tertiary-container p-7 flex flex-col">
          <div class="flex items-center justify-between">
            <h2 class="headline text-2xl">Quarterly goal</h2>
            <button class="ibtn v-standard sl spring text-on-tertiary-container!" aria-label="More"><span class="ms" aria-hidden="true">more_vert</span></button>
          </div>
          <div class="relative self-center my-3 w-full max-w-[270px] aspect-square">
            <svg id="goalRing" viewBox="0 0 48 48" class="w-full h-full"></svg>
            <div class="absolute inset-0 grid place-items-center text-center">
              <div><div class="display text-[64px]" id="goalPct">72%</div><div class="text-sm font-semibold opacity-75" id="goalSub">$1.08M of $1.5M</div></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 mt-auto mb-4">
            <div class="rounded-md bg-tertiary/10 px-4 py-3"><div class="text-xs font-semibold opacity-75">Days left</div><div class="headline text-2xl" id="goalDays">16</div></div>
            <div class="rounded-md bg-tertiary/10 px-4 py-3"><div class="text-xs font-semibold opacity-75">Daily run rate</div><div class="headline text-2xl">$68k</div></div>
          </div>
          <div class="cgroup sm" id="goalQ" data-single>
            <button class="sl spring" aria-pressed="false" data-v=".94" data-sub="$1.31M of $1.4M">Q1</button>
            <button class="sl spring" aria-pressed="false" data-v="1" data-sub="$1.46M of $1.45M">Q2</button>
            <button class="sl spring" aria-pressed="false" data-v=".88" data-sub="$1.29M of $1.47M">Q3</button>
            <button class="sl spring" aria-pressed="true" data-v=".72" data-sub="$1.08M of $1.5M">Q4</button>
          </div>
        </section>

        <!-- KPIs -->
        <div id="kpis" class="contents"></div>

        <!-- Revenue chart -->
        <section class="card sm:col-span-2 lg:col-span-8 bg-surface-container-low p-7 flex flex-col">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 class="headline text-2xl">Revenue</h2>
              <div class="text-sm text-on-surface-variant mt-1"><span id="revTotal" class="font-semibold text-on-surface">$381k</span> · <span id="revRange">this year</span></div>
            </div>
            <div class="flex items-center gap-3">
              <div class="relative w-8 h-8 opacity-0 transition-opacity" id="chartLoader"><svg viewBox="0 0 48 48" class="w-8 h-8"><path data-loader fill="var(--md-primary)"/></svg></div>
              <div class="cgroup" id="rangeGroup" data-single>
                <button class="sl spring" aria-pressed="false" data-range="7d">7D</button>
                <button class="sl spring" aria-pressed="false" data-range="30d">30D</button>
                <button class="sl spring" aria-pressed="false" data-range="90d">90D</button>
                <button class="sl spring" aria-pressed="true" data-range="1y">1Y</button>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-5 mt-5 text-sm">
            <span class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-primary"></span>Revenue</span>
            <span class="flex items-center gap-2"><span class="w-5 h-[3px] rounded-full bg-tertiary"></span>Target</span>
          </div>
          <div class="relative mt-4 flex-1 min-h-[280px] grid grid-cols-[40px_1fr] gap-x-2">
            <div id="yAxis" class="relative text-xs text-on-surface-variant"></div>
            <div class="relative" id="chartArea">
              <div id="gridLines" class="absolute inset-0 bottom-7 pointer-events-none"></div>
              <div id="bars" class="absolute inset-x-0 top-0 bottom-7 flex items-end gap-[6px] sm:gap-2"></div>
              <svg id="targetLine" class="absolute inset-x-0 top-0 bottom-7 w-full h-[calc(100%-28px)] pointer-events-none overflow-visible" preserveAspectRatio="none"></svg>
              <div id="xLabels" class="absolute inset-x-0 bottom-0 h-6 flex gap-[6px] sm:gap-2 text-xs text-on-surface-variant"></div>
              <div id="chartTip" class="tooltip"></div>
            </div>
          </div>
        </section>

        <!-- Traffic -->
        <section class="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between">
            <h2 class="headline text-2xl">Traffic</h2><span class="pill ok">Live</span>
          </div>
          <div class="relative self-center my-5 w-[210px] h-[210px]">
            <svg id="donut" viewBox="0 0 120 120" class="w-full h-full -rotate-90"></svg>
            <div class="absolute inset-0 grid place-items-center text-center pointer-events-none">
              <div><div class="display text-[44px]" id="donutVal">48.2k</div><div class="text-sm text-on-surface-variant font-medium" id="donutLab">visits this week</div></div>
            </div>
          </div>
          <div id="trafficLegend" class="xlist mt-auto"></div>
        </section>

        <!-- Orders -->
        <section class="card sm:col-span-2 lg:col-span-8 lg:row-span-2 bg-surface-container-low p-5 sm:p-7 flex flex-col">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="headline text-2xl">Recent orders</h2>
              <div class="text-sm text-on-surface-variant mt-1">248 orders this month</div>
            </div>
            <button class="btn btn-sm v-tonal sl spring" data-snack="Opening all orders"><span>View all</span><span class="ms" aria-hidden="true">arrow_forward</span></button>
          </div>
          <div id="orderFilters" class="flex flex-wrap gap-2 mt-5" data-single-chip>
            <button class="chip sl spring" aria-pressed="true" data-f="all"><span class="ms chk" aria-hidden="true">check</span>All</button>
            <button class="chip sl spring" aria-pressed="false" data-f="paid"><span class="ms chk" aria-hidden="true">check</span>Paid</button>
            <button class="chip sl spring" aria-pressed="false" data-f="pending"><span class="ms chk" aria-hidden="true">check</span>Pending</button>
            <button class="chip sl spring" aria-pressed="false" data-f="shipped"><span class="ms chk" aria-hidden="true">check</span>Shipped</button>
            <button class="chip sl spring" aria-pressed="false" data-f="refunded"><span class="ms chk" aria-hidden="true">check</span>Refunded</button>
          </div>
          <div class="hidden md:grid grid-cols-[40px_1.6fr_1.4fr_1fr_0.9fr_110px_40px] items-center gap-3 px-3 mt-5 mb-2 label-caps">
            <label class="cb" aria-label="Select all"><input type="checkbox" id="selectAll" /><span class="box"><span class="ms" aria-hidden="true">check</span></span></label>
            <span>Customer</span><span>Product</span><span>Date</span><span class="text-right">Amount</span><span>Status</span><span></span>
          </div>
          <div id="orderRows" class="xlist mt-3 md:mt-0"></div>
          <div class="flex items-center justify-between mt-auto pt-5 text-sm text-on-surface-variant">
            <span id="orderCount">Showing 8 of 248</span>
            <div class="flex items-center gap-1">
              <button class="ibtn v-standard sl spring" aria-label="Previous page"><span class="ms" aria-hidden="true">chevron_left</span></button>
              <button class="ibtn v-toggle sl spring" aria-pressed="true">1</button>
              <button class="ibtn v-standard sl spring">2</button>
              <button class="ibtn v-standard sl spring">3</button>
              <button class="ibtn v-standard sl spring" aria-label="Next page"><span class="ms" aria-hidden="true">chevron_right</span></button>
            </div>
          </div>
        </section>

        <!-- Team -->
        <section class="card lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between mb-4">
            <div><h2 class="headline text-2xl">Team</h2><div class="text-sm text-on-surface-variant mt-1"><span id="onlineCount">3</span> online now</div></div>
            <button class="btn btn-sm v-tonal sl spring" data-snack="Invite link copied"><span class="ms" aria-hidden="true">person_add</span>Invite</button>
          </div>
          <div id="teamList" class="xlist"></div>
        </section>

        <!-- System health -->
        <section class="card lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between mb-5">
            <h2 class="headline text-2xl">System health</h2>
            <span class="pill ok">Normal</span>
          </div>
          <div id="systemList" class="flex flex-col gap-5"></div>
          <div class="flex items-center justify-between mt-6 pt-5 border-t border-outline-variant">
            <div><div class="font-semibold">Maintenance mode</div><div class="text-xs text-on-surface-variant">Pause storefront checkout</div></div>
            <label class="sw"><input type="checkbox" id="maint" /><span class="track"><span class="thumb"><span class="ms" aria-hidden="true">check</span></span></span></label>
          </div>
        </section>

        <!-- Tasks -->
        <section class="card sm:col-span-2 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between mb-4">
            <div><h2 class="headline text-2xl">Tasks</h2><div class="text-sm text-on-surface-variant mt-1"><span id="taskLeft">3</span> left today</div></div>
            <div class="w-10 h-10" aria-hidden="true"><svg viewBox="0 0 48 48" class="w-10 h-10" id="taskRing"></svg></div>
          </div>
          <div id="taskList" class="xlist"></div>
          <form id="taskForm" class="search mt-4 h-14 bg-surface-container-highest!">
            <span class="ms text-on-surface-variant" aria-hidden="true">add_task</span>
            <input id="taskInput" placeholder="Add a task" />
            <button class="ibtn v-filled sl spring" aria-label="Add task"><span class="ms" aria-hidden="true">arrow_upward</span></button>
          </form>
        </section>

        <!-- Activity -->
        <section class="card sm:col-span-1 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between mb-5">
            <h2 class="headline text-2xl">Activity</h2>
            <span class="flex items-center gap-2 text-sm font-semibold text-primary"><svg viewBox="0 0 48 48" class="w-6 h-6"><path data-loader data-offset="2" fill="var(--md-primary)"/></svg>Live</span>
          </div>
          <ol id="activityList" class="relative flex flex-col gap-5"></ol>
        </section>

        <!-- Top products -->
        <section class="card sm:col-span-1 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
          <div class="flex items-center justify-between mb-5">
            <h2 class="headline text-2xl">Top products</h2>
            <button class="ibtn v-standard sl spring" aria-label="More"><span class="ms" aria-hidden="true">more_vert</span></button>
          </div>
          <div id="productList" class="flex flex-col gap-4"></div>
        </section>
      </div>
<!-- ══════════════ SELECTION TOOLBAR ══════════════ -->
  <div id="selBar" role="region" aria-label="Bulk actions" class="fixed left-1/2 bottom-24 md:bottom-8 z-50 -translate-x-1/2 transition-[translate,opacity,scale] duration-(--sd) ease-spring translate-y-[160%] opacity-0 pointer-events-none">
    <div class="toolbar vibrant pl-5 gap-2">
      <span class="font-semibold mr-1 sm:mr-2 whitespace-nowrap"><span id="selCount">0</span><span class="hidden sm:inline"> selected</span></span>
      <button class="btn btn-sm v-filled sl spring" data-bulk="shipped"><span class="ms" aria-hidden="true">local_shipping</span><span class="hidden sm:inline">Mark shipped</span></button>
      <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Print" data-snack="Sending to printer"><span class="ms" aria-hidden="true">print</span></button>
      <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Delete" data-bulk="delete"><span class="ms" aria-hidden="true">delete</span></button>
      <button class="ibtn md v-standard sl spring text-on-primary-container!" aria-label="Clear selection" id="selClear"><span class="ms" aria-hidden="true">close</span></button>
    </div>
  </div>`;

export default function render(main, ctx) {
  main.innerHTML = HTML;
  hydrate(main, ctx);
  const q = s => $(s, main);
  const every = (fn, ms) => { const t = setInterval(fn, ms); ctx.cleanup(() => clearInterval(t)); };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); ctx.cleanup(() => clearTimeout(t)); };

  /* ── hero ── */
  {
    const h = new Date().getHours();
    q('#greeting').textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    q('#today').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const sets = [['flower8', 'cookie12', 'softBurst'], ['cookie9', 'clover4', 'sunny'], ['burst12', 'pentagon', 'cookie6'], ['clover8', 'cookie4', 'gem']];
    const geo = [{ cx: 230, cy: 170, r: 165 }, { cx: 95, cy: 300, r: 85 }, { cx: 330, cy: 345, r: 52 }];
    const morphs = geo.map((g, i) => morph(q('#hero' + i), { ...g, shape: sets[0][i] }));
    ctx.cleanup(() => morphs.forEach(m => m.destroy()));
    let k = 0, timer;
    const next = () => { k = (k + 1) % sets.length; morphs.forEach((m, i) => later(() => m.to(sets[k][i]), i * 90)); };
    const start = () => { timer = setInterval(next, 4200); };
    start(); ctx.cleanup(() => clearInterval(timer));
    q('#heroArt').addEventListener('click', () => { clearInterval(timer); next(); start(); });
  }

  /* ── goal ring ── */
  {
    const ring = wavyCircular(q('#goalRing'), { value: 0, stroke: 3.4, amplitude: 1.1, waves: 12, color: 'var(--md-tertiary)', track: 'color-mix(in srgb, var(--md-tertiary) 22%, transparent)' });
    ctx.cleanup(() => ring.destroy());
    q('#goalRing').setAttribute('role', 'img');
    const pct = q('#goalPct');
    let cur = 0;
    const setGoal = (v, sub) => {
      ring.set(v);
      tween(cur, v, x => (pct.textContent = Math.round(x * 100) + '%'), SPRING_SLOW);
      cur = v; q('#goalSub').textContent = sub;
      q('#goalRing').setAttribute('aria-label', `Goal progress ${Math.round(v * 100)} percent`);
    };
    later(() => setGoal(0.72, '$1.08M of $1.5M'), 250);
    q('#goalQ').setAttribute('role', 'group'); q('#goalQ').setAttribute('aria-label', 'Quarter');
    q('#goalQ').addEventListener('select', e => setGoal(+e.detail.dataset.v, e.detail.dataset.sub));
  }

  /* ── KPIs (container-query type so numbers never clip) ── */
  {
    const style = {
      primary: { card: 'bg-primary text-on-primary', shape: 'var(--md-on-primary)', icon: 'text-primary' },
      tertiary: { card: 'bg-tertiary-container text-on-tertiary-container', shape: 'var(--md-tertiary)', icon: 'text-on-tertiary' },
      secondary: { card: 'bg-secondary-container text-on-secondary-container', shape: 'var(--md-secondary)', icon: 'text-on-secondary' },
      surface: { card: 'bg-surface-container-high text-on-surface', shape: 'var(--md-primary)', icon: 'text-on-primary' },
    };
    const wrap = q('#kpis');
    wrap.innerHTML = D.kpis.map(k => {
      const s = style[k.tone];
      const max = Math.max(...k.spark), min = Math.min(...k.spark);
      const line = smoothPath(k.spark.map((v, i) => [(i / (k.spark.length - 1)) * 200, 58 - ((v - min) / (max - min || 1)) * 50]));
      const up = k.delta >= 0;
      return `
      <section class="card lg:col-span-6 xl:col-span-3 ${s.card} relative overflow-hidden p-6 flex flex-col min-h-[220px] spring active:scale-[.98] group @container" aria-label="${k.label}">
        <div class="flex items-center gap-3 relative z-10 min-w-0">
          <div class="relative w-12 h-12 grid place-items-center flex-none">
            <svg viewBox="0 0 48 48" class="absolute inset-0 w-12 h-12 transition-[rotate] duration-(--sd-slow) ease-spring-slow group-hover:rotate-90" aria-hidden="true"><path d="${shapePath(k.shape)}" fill="${s.shape}"/></svg>
            <span class="ms filled relative ${s.icon}" aria-hidden="true">${k.icon}</span>
          </div>
          <h2 class="font-semibold truncate min-w-0">${k.label}</h2>
          <button class="ibtn v-standard sl spring ml-auto text-current!" aria-label="${k.label} options" data-tip="Options"><span class="ms" aria-hidden="true">more_vert</span></button>
        </div>
        <div class="mt-auto relative z-10">
          <div class="display text-[clamp(28px,16cqi,46px)] tabular-nums whitespace-nowrap" data-count="${k.value}" data-prefix="${k.prefix || ''}" data-suffix="${k.suffix || ''}" data-dec="${k.decimals || 0}">0</div>
          <span class="inline-flex items-center gap-1 h-7 px-2.5 mt-3 rounded-full bg-current/12 text-sm font-semibold"><span class="ms text-[18px]" aria-hidden="true">${up ? 'trending_up' : 'trending_down'}</span><span class="sr-only">${up ? 'Up' : 'Down'}</span>${up ? '+' : ''}${k.delta}%</span>
        </div>
        <svg viewBox="0 0 200 64" preserveAspectRatio="none" class="absolute right-0 bottom-0 w-[58%] h-20 opacity-90" aria-hidden="true">
          <path d="${line} L200,64 L0,64 Z" fill="currentColor" opacity=".10"/>
          <path d="${line}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="spark"/>
        </svg>
      </section>`;
    }).join('');
    $$('[data-count]', wrap).forEach((el, i) => {
      const v = +el.dataset.count, dec = +el.dataset.dec;
      const fmt = x => el.dataset.prefix + x.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + el.dataset.suffix;
      later(() => ctx.cleanup(tween(0, v, x => (el.textContent = fmt(x)), SPRING_SLOW)), 120 + i * 90);
      enter(el.closest('section'), i);
    });
    requestAnimationFrame(() => $$('.spark', wrap).forEach((p, i) => {
      p.style.transition = `stroke-dashoffset 1.2s ${cssVar('--sp-slow')} ${200 + i * 90}ms`;
      p.style.strokeDashoffset = 0;
    }));
  }

  /* ── revenue chart ── */
  {
    const bars = q('#bars'), xl = q('#xLabels'), yAxis = q('#yAxis'), grid = q('#gridLines'), tip = q('#chartTip'), area = q('#chartArea'), tl = q('#targetLine');
    const rangeName = { '7d': 'last 7 days', '30d': 'last 30 days', '90d': 'last 90 days', '1y': 'this year' };
    const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p / 0.5) * p * 0.5; };
    let current = null, last = null;
    q('#rangeGroup').setAttribute('role', 'group'); q('#rangeGroup').setAttribute('aria-label', 'Date range');
    bars.setAttribute('role', 'group'); bars.setAttribute('aria-label', 'Revenue by period');

    function drawTarget(d, max) {
      if (!area.isConnected) return;
      const W = area.clientWidth, H = bars.clientHeight;
      tl.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const ar = area.getBoundingClientRect();
      const pts = [...bars.children].map((b, i) => { const r = b.getBoundingClientRect(); return [r.left - ar.left + r.width / 2, H - (d.target[i] / max) * H]; });
      tl.innerHTML = `<path d="${smoothPath(pts)}" fill="none" stroke="var(--md-tertiary)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7" pathLength="${pts.length * 40}"/>
        ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--md-tertiary)"/>`).join('')}`;
      tl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 200, fill: 'backwards' });
    }
    function render(range) {
      const d = D.revenue[range];
      const max = niceMax(Math.max(...d.values, ...d.target) * 1.08), n = d.values.length;
      const best = d.values.indexOf(Math.max(...d.values));
      yAxis.innerHTML = [0, 1, 2, 3].map(i => `<span class="absolute right-0 translate-y-1/2" style="bottom:calc(28px + (100% - 28px) * ${i / 3})">$${Math.round((max * i) / 3)}k</span>`).join('');
      grid.innerHTML = [0, 1, 2, 3].map(i => `<div class="absolute inset-x-0 border-t border-dashed border-outline-variant" style="bottom:${(i / 3) * 100}%"></div>`).join('');
      if (!current || D.revenue[current].values.length !== n) {
        bars.innerHTML = d.values.map((_, i) => `<button class="bar flex-1 max-w-[56px] mx-auto h-0 rounded-full spring ${i === best ? 'bg-primary' : 'bg-secondary-container hover:bg-primary/70'}" data-i="${i}"></button>`).join('');
        xl.innerHTML = d.labels.map(l => `<span class="flex-1 max-w-[56px] mx-auto text-center truncate">${l}</span>`).join('');
      } else {
        [...bars.children].forEach((b, i) => { b.classList.remove('bg-primary', 'bg-secondary-container', 'hover:bg-primary/70'); b.classList.add(...(i === best ? ['bg-primary'] : ['bg-secondary-container', 'hover:bg-primary/70'])); });
        [...xl.children].forEach((s, i) => (s.textContent = d.labels[i]));
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        [...bars.children].forEach((b, i) => {
          b.style.transitionDelay = `${i * 22}ms`;
          b.style.height = `${(d.values[i] / max) * 100}%`;
          b.dataset.v = d.values[i]; b.dataset.l = d.labels[i];
          b.setAttribute('aria-label', `${d.labels[i]}: $${d.values[i]}k${i === best ? ', best period' : ''}`);
        });
        later(() => drawTarget(d, max), 60);
      }));
      const total = d.values.reduce((a, b) => a + b, 0);
      q('#revTotal').textContent = `$${Math.round(total).toLocaleString()}k`;
      q('#revRange').textContent = rangeName[range];
      current = range; last = { d, max };
    }
    const showTip = b => {
      const ar = area.getBoundingClientRect(), r = b.getBoundingClientRect();
      tip.innerHTML = `${b.dataset.l} · <b>$${b.dataset.v}k</b>`;
      tip.style.left = r.left - ar.left + r.width / 2 + 'px'; tip.style.top = r.top - ar.top + 'px';
      tip.classList.add('show');
    };
    bars.addEventListener('pointerover', e => { const b = e.target.closest('.bar'); if (b) showTip(b); });
    bars.addEventListener('focusin', e => { const b = e.target.closest('.bar'); if (b) showTip(b); });
    bars.addEventListener('pointerleave', () => tip.classList.remove('show'));
    bars.addEventListener('focusout', () => tip.classList.remove('show'));
    const loader = q('#chartLoader');
    loader.setAttribute('role', 'status'); loader.setAttribute('aria-label', 'Loading');
    q('#rangeGroup').addEventListener('select', e => { loader.style.opacity = 1; later(() => { render(e.detail.dataset.range); loader.style.opacity = 0; }, 420); });
    render('1y');
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => last && drawTarget(last.d, last.max), 120); };
    addEventListener('resize', onResize); ctx.cleanup(() => removeEventListener('resize', onResize));
  }

  /* ── traffic donut ── */
  {
    const svg = q('#donut'), legend = q('#trafficLegend');
    const R = 48, C = 2 * Math.PI * R, SW = 16, GAP = SW + 7;
    let start = 0;
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Traffic sources: ' + D.traffic.map(t => `${t.label} ${t.value}%`).join(', '));
    svg.innerHTML = D.traffic.map((t, i) => {
      const len = (t.value / 100) * C;
      const el = `<circle class="seg" data-i="${i}" cx="60" cy="60" r="${R}" fill="none" stroke="${t.color}" stroke-width="${SW}" stroke-linecap="round"
        stroke-dasharray="0 ${C}" stroke-dashoffset="${-start - GAP / 2}" data-len="${Math.max(0.1, len - GAP)}"
        style="transition: stroke-dasharray var(--sd-slow) var(--sp-slow) ${i * 90}ms, stroke-width var(--sd) var(--sp), opacity .2s; cursor:pointer"/>`;
      start += len;
      return el;
    }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.seg', svg).forEach(s => s.setAttribute('stroke-dasharray', `${s.dataset.len} ${C}`))));
    legend.innerHTML = D.traffic.map((t, i) => `
      <button class="lg-row spring flex items-center gap-3 px-3 py-2.5 bg-surface-container text-left w-full" data-i="${i}">
        <svg viewBox="0 0 48 48" class="w-7 h-7 hover-twist flex-none" aria-hidden="true"><path d="${shapePath(t.shape)}" fill="${t.color}"/></svg>
        <span class="flex-1 text-sm font-medium">${t.label}</span>
        <span class="font-bold tabular-nums">${t.value}%</span>
      </button>`).join('');
    const val = q('#donutVal'), lab = q('#donutLab');
    const focus = i => {
      $$('.seg', svg).forEach(s => { const on = i === null || +s.dataset.i === i; s.setAttribute('stroke-width', i !== null && on ? SW + 6 : SW); s.style.opacity = on ? 1 : 0.35; });
      $$('.lg-row', legend).forEach(r => r.classList.toggle('bg-secondary-container!', +r.dataset.i === i));
      if (i === null) { val.textContent = '48.2k'; lab.textContent = 'visits this week'; }
      else { val.textContent = D.traffic[i].value + '%'; lab.textContent = D.traffic[i].label; }
    };
    [svg, legend].forEach(el => {
      el.addEventListener('pointerover', e => { const t = e.target.closest('[data-i]'); if (t) focus(+t.dataset.i); });
      el.addEventListener('pointerleave', () => focus(null));
    });
    legend.addEventListener('focusin', e => { const t = e.target.closest('[data-i]'); if (t) focus(+t.dataset.i); });
    legend.addEventListener('focusout', () => focus(null));
  }

  /* ── recent orders (selection + bulk actions) ── */
  {
    let orders = D.orders.map(o => ({ ...o }));
    let filter = 'all';
    const rows = q('#orderRows'), selBar = q('#selBar'), selectAll = q('#selectAll');
    const selected = new Set();
    q('#orderFilters').setAttribute('role', 'group'); q('#orderFilters').setAttribute('aria-label', 'Filter by status');
    const row = o => {
      const st = D.statusMeta[o.status];
      return `
      <div class="order-row spring grid grid-cols-[40px_1fr_auto] md:grid-cols-[40px_1.6fr_1.4fr_1fr_0.9fr_110px_40px] items-center gap-3 px-3 py-2.5 bg-surface-container-lowest hover:bg-surface-container" data-id="${o.id}" ${selected.has(o.id) ? 'data-selected' : ''}>
        <label class="cb" aria-label="Select order ${o.id} from ${o.customer}"><input type="checkbox" ${selected.has(o.id) ? 'checked' : ''} /><span class="box"><span class="ms" aria-hidden="true">check</span></span></label>
        <div class="flex items-center gap-3 min-w-0">
          ${avatar(o.customer, o.shape, o.tone)}
          <div class="min-w-0"><div class="font-semibold truncate">${o.customer}</div><div class="text-xs text-on-surface-variant truncate">${o.id}<span class="md:hidden"> · ${o.product}</span></div></div>
        </div>
        <div class="hidden md:block truncate text-sm">${o.product}</div>
        <div class="hidden md:block text-sm text-on-surface-variant">${o.date}</div>
        <div class="hidden md:block text-right font-bold tabular-nums">${money(o.amount, 2)}</div>
        <div class="hidden md:block"><span class="pill ${st.cls}">${st.label}</span></div>
        <div class="md:hidden flex flex-col items-end gap-1"><span class="font-bold tabular-nums">${money(o.amount, 2)}</span><span class="pill ${st.cls}">${st.label}</span></div>
        <a href="#/orders?q=${encodeURIComponent(o.id)}" class="ibtn v-standard sl spring hidden md:inline-grid" aria-label="Open order ${o.id}" data-tip="Open order"><span class="ms" aria-hidden="true">open_in_new</span></a>
      </div>`;
    };
    const visible = () => orders.filter(o => filter === 'all' || o.status === filter);
    function render(animate = true) {
      const list = visible();
      rows.innerHTML = list.length ? list.map(row).join('') : `<div class="p-10 text-center text-on-surface-variant bg-surface-container-lowest">No ${filter} orders 🌸</div>`;
      if (animate) [...rows.children].forEach((r, i) => enter(r, i));
      q('#orderCount').textContent = `Showing ${list.length} of 248`;
      syncSel();
    }
    function syncSel() {
      const n = selected.size;
      q('#selCount').textContent = n;
      selBar.classList.toggle('translate-y-[160%]', !n);
      selBar.classList.toggle('opacity-0', !n);
      selBar.classList.toggle('pointer-events-none', !n);
      selBar.toggleAttribute('inert', !n);
      document.body.classList.toggle('has-selection', n > 0);
      const vis = visible();
      selectAll.checked = vis.length > 0 && vis.every(o => selected.has(o.id));
      selectAll.indeterminate = !selectAll.checked && vis.some(o => selected.has(o.id));
    }
    ctx.cleanup(() => document.body.classList.remove('has-selection'));
    rows.addEventListener('change', e => {
      const r = e.target.closest('.order-row'); if (!r) return;
      e.target.checked ? selected.add(r.dataset.id) : selected.delete(r.dataset.id);
      r.toggleAttribute('data-selected', e.target.checked);
      syncSel();
    });
    selectAll.addEventListener('change', () => {
      visible().forEach(o => (selectAll.checked ? selected.add(o.id) : selected.delete(o.id)));
      $$('.order-row', rows).forEach(r => { const on = selected.has(r.dataset.id); r.toggleAttribute('data-selected', on); r.querySelector('input').checked = on; });
      syncSel();
    });
    q('#selClear').addEventListener('click', () => { selected.clear(); render(false); });
    $$('[data-bulk]', main).forEach(b => b.addEventListener('click', async () => {
      const ids = [...selected];
      if (b.dataset.bulk === 'shipped') {
        orders.forEach(o => ids.includes(o.id) && (o.status = 'shipped'));
        selected.clear(); render(false);
        snack(`${ids.length} order${ids.length > 1 ? 's' : ''} marked as shipped`);
      } else {
        const backup = orders.slice();
        await Promise.all($$('.order-row', rows).filter(r => ids.includes(r.dataset.id)).map(leave));
        orders = orders.filter(o => !ids.includes(o.id));
        selected.clear(); render(false);
        snack(`${ids.length} order${ids.length > 1 ? 's' : ''} deleted`, 'Undo', () => { orders = backup; render(); });
      }
    }));
    q('#orderFilters').addEventListener('click', e => {
      const c = e.target.closest('.chip'); if (!c) return;
      $$('#orderFilters .chip', main).forEach(x => x.setAttribute('aria-pressed', x === c));
      filter = c.dataset.f; render();
    });
    render();
  }

  /* ── team ── */
  q('#teamList').innerHTML = D.team.map(m => `
    <div class="flex items-center gap-3 px-3 py-2.5 bg-surface-container-lowest">
      <div class="relative">${avatar(m.name, m.shape, m.tone, 'w-11 h-11')}
        <span class="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full ring-[3px] ring-surface-container-lowest ${m.online ? 'bg-primary' : 'bg-outline-variant'}" aria-hidden="true"></span></div>
      <div class="flex-1 min-w-0"><div class="font-semibold truncate">${m.name}<span class="sr-only">, ${m.online ? 'online' : 'offline'}</span></div><div class="text-xs text-on-surface-variant">${m.role}</div></div>
      <a href="#/messages" class="ibtn v-standard sl spring" aria-label="Message ${m.name}" data-tip="Message"><span class="ms" aria-hidden="true">chat_bubble</span></a>
    </div>`).join('');
  q('#onlineCount').textContent = D.team.filter(m => m.online).length;

  /* ── system health (live) ── */
  {
    const list = q('#systemList');
    list.innerHTML = D.system.map(s => `
      <div>
        <div class="flex items-center gap-3 mb-2">
          <span class="w-9 h-9 grid place-items-center rounded-sm bg-secondary-container text-on-secondary-container flex-none" aria-hidden="true"><span class="ms text-[20px]">${s.icon}</span></span>
          <span class="font-semibold flex-1" id="sys-${s.label}">${s.label}</span><span class="tabular-nums font-bold" data-pct>${Math.round(s.value * 100)}%</span>
        </div>
        <svg class="w-full h-4 block" data-sys role="progressbar" aria-labelledby="sys-${s.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(s.value * 100)}"></svg>
      </div>`).join('');
    const svgs = $$('[data-sys]', list);
    const waves = svgs.map((svg, i) => wavyLinear(svg, { value: 0, color: D.system[i].value > 0.8 ? 'var(--md-tertiary)' : 'var(--md-primary)' }));
    ctx.cleanup(() => waves.forEach(w => w.destroy()));
    const vals = D.system.map(s => s.value);
    later(() => waves.forEach((w, i) => w.set(vals[i])), 300);
    every(() => {
      vals.forEach((v, i) => {
        if (i === 2) return;
        vals[i] = Math.min(0.95, Math.max(0.15, v + (Math.random() - 0.5) * 0.12));
        waves[i].set(vals[i]);
        $$('[data-pct]', list)[i].textContent = Math.round(vals[i] * 100) + '%';
        svgs[i].setAttribute('aria-valuenow', Math.round(vals[i] * 100));
      });
    }, 3000);
    q('#maint').setAttribute('role', 'switch'); q('#maint').setAttribute('aria-label', 'Maintenance mode');
    q('#maint').addEventListener('change', e => snack(e.target.checked ? 'Maintenance mode on, checkout paused' : 'Storefront is live again'));
  }

  /* ── tasks ── */
  {
    const tasks = D.tasks.map(t => ({ ...t }));
    const list = q('#taskList');
    const ring = wavyCircular(q('#taskRing'), { value: 0, stroke: 5, amplitude: 1, waves: 8 });
    ctx.cleanup(() => ring.destroy());
    const item = (t, i) => `
      <label class="task spring flex items-center gap-2 pl-1 pr-4 py-1.5 bg-surface-container-lowest cursor-pointer ${t.done ? 'opacity-60' : ''}" data-i="${i}">
        <span class="cb"><input type="checkbox" ${t.done ? 'checked' : ''} /><span class="box"><span class="ms" aria-hidden="true">check</span></span></span>
        <span class="flex-1 min-w-0"><span class="block font-medium truncate t-title ${t.done ? 'line-through decoration-2 decoration-primary' : ''}">${t.title}</span>
        <span class="text-xs text-on-surface-variant">${t.due} · ${t.tag}</span></span>
      </label>`;
    const sync = () => { const left = tasks.filter(t => !t.done).length; q('#taskLeft').textContent = left; ring.set(tasks.length ? (tasks.length - left) / tasks.length : 0); };
    const renderTasks = () => { list.innerHTML = tasks.map(item).join(''); sync(); };
    list.addEventListener('change', e => {
      const l = e.target.closest('.task'), t = tasks[+l.dataset.i];
      t.done = e.target.checked;
      l.classList.toggle('opacity-60', t.done);
      ['line-through', 'decoration-2', 'decoration-primary'].forEach(c => l.querySelector('.t-title').classList.toggle(c, t.done));
      sync();
      if (tasks.every(x => x.done)) snack('All done. Go have a coffee ☕');
    });
    q('#taskForm').addEventListener('submit', e => {
      e.preventDefault();
      const inp = q('#taskInput'), v = inp.value.trim(); if (!v) return;
      tasks.unshift({ title: v, due: 'Today', done: false, tag: 'Inbox' });
      inp.value = ''; renderTasks(); enter(list.firstElementChild, 0, { opacity: 0, translate: '0 -12px', scale: 0.9 });
    });
    q('#taskInput').setAttribute('aria-label', 'New task');
    renderTasks();
  }

  /* ── activity (live feed) ── */
  {
    const list = q('#activityList');
    list.setAttribute('aria-live', 'off');
    const item = a => `
      <li class="relative flex gap-3">
        <span class="relative z-10 w-10 h-10 grid place-items-center flex-none" aria-hidden="true">
          <svg viewBox="0 0 48 48" class="absolute inset-0 w-10 h-10"><path d="${shapePath('cookie6')}" fill="${TONE[a.tone].fill}"/></svg>
          <span class="ms filled relative text-[20px]" style="color:${TONE[a.tone].ink}">${a.icon}</span>
        </span>
        <div class="pt-1 min-w-0"><div class="text-sm leading-snug">${a.text}</div><div class="text-xs text-on-surface-variant mt-0.5">${a.time}</div></div>
      </li>`;
    list.innerHTML = `<span class="absolute left-5 top-5 bottom-5 w-0.5 -translate-x-1/2 rounded-full bg-outline-variant" aria-hidden="true"></span>` + D.activity.map(item).join('');
    const feed = [
      { icon: 'shopping_bag', text: '<b>Hana</b> placed order <b>#10483</b>', tone: 'primary' },
      { icon: 'favorite', text: '<b>Bloom Vase Set</b> was wishlisted 12×', tone: 'tertiary' },
      { icon: 'payments', text: 'Payout of <b>$4,210</b> sent', tone: 'secondary' },
    ];
    let f = 0;
    every(() => {
      list.children[0].insertAdjacentHTML('afterend', item({ ...feed[f++ % feed.length], time: 'just now' }));
      enter(list.children[1], 0, { opacity: 0, translate: '0 -16px', scale: 0.8 });
      const items = list.querySelectorAll('li');
      if (items.length > 5) items[items.length - 1].remove();
      items.forEach((li, i) => { if (i > 0) { const t = li.querySelector('.text-xs'); if (t.textContent === 'just now') t.textContent = 'moments ago'; } });
    }, 7000);
  }

  /* ── top products ── */
  {
    const list = q('#productList');
    list.innerHTML = D.products.map(p => `
      <div class="flex items-center gap-4">
        <svg viewBox="0 0 1 1" class="w-16 h-16 flex-none hover-twist" aria-hidden="true"><g clip-path="url(#clip-${p.shape})">
          <rect width="1" height="1" fill="${TONE[p.a].fill}"/><circle cx=".72" cy=".3" r=".3" fill="${TONE[p.b].strong}"/><rect y=".64" width="1" height=".4" fill="${TONE[p.a].strong}"/></g></svg>
        <div class="flex-1 min-w-0">
          <div class="flex items-baseline justify-between gap-2"><span class="font-semibold truncate" id="prod-${p.shape}">${p.name}</span><span class="text-xs text-on-surface-variant whitespace-nowrap">${p.sold} sold</span></div>
          <svg class="w-full h-4 block mt-1.5" data-stock role="progressbar" aria-label="${p.name} stock" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p.stock * 100)}"></svg>
          <div class="flex items-center justify-between gap-2 text-xs mt-1"><span class="${p.stock < 0.25 ? 'text-tertiary font-bold' : 'text-on-surface-variant'}">${Math.round(p.stock * 100)}% in stock${p.stock < 0.25 ? ' · low' : ''}</span>
          ${p.stock < 0.25 ? `<button class="btn btn-xs v-tonal sl spring h-7! flex-none" data-snack="Restock order sent for ${p.name}">Restock</button>` : ''}</div>
        </div>
      </div>`).join('');
    $$('[data-stock]', list).forEach((svg, i) => {
      const p = D.products[i];
      const w = wavyLinear(svg, { value: 0, amplitude: 2.2, wavelength: 28, color: p.stock < 0.25 ? 'var(--md-tertiary)' : 'var(--md-primary)' });
      ctx.cleanup(() => w.destroy());
      later(() => w.set(p.stock), 400 + i * 120);
    });
  }
}
