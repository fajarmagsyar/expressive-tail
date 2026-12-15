import { $, $$, esc, hydrate, shapeIcon, announce, enter } from '../lib/ui.js';
import * as D from '../data/help.js';

export const title = 'Help';

const mark = (text, q) => {
  const safe = esc(text);
  if (!q) return safe;
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
  return safe.replace(re, '<mark class="bg-tertiary-container text-on-tertiary-container rounded-[4px] [box-decoration-break:clone] shadow-[0_0_0_2px_var(--md-tertiary-container)]">$1</mark>');
};

export default function render(main, ctx) {
  main.innerHTML = `
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
    <section class="card lg:col-span-12 bg-primary-container text-on-primary-container relative overflow-hidden px-6 py-10 sm:p-12 @container" aria-labelledby="helpTitle">
      <svg viewBox="0 0 400 300" class="absolute right-[-40px] top-[-30px] w-[34%] xl:w-[40%] min-w-[200px] max-w-[460px] opacity-90 pointer-events-none hidden md:block" aria-hidden="true">
        <g class="spin-slow"><path data-shape="flower8" transform="translate(150 20) scale(5)" fill="var(--md-primary)"/></g>
        <g class="spin-rev"><path data-shape="sunny" transform="translate(40 170) scale(2.4)" fill="var(--md-tertiary)"/></g>
        <g class="spin-slow"><path data-shape="clover4" transform="translate(320 200) scale(1.4)" fill="var(--md-on-primary-container)"/></g>
      </svg>
      <div class="relative z-10 max-w-2xl">
        <div class="label-caps text-on-primary-container! opacity-80 mb-3">Help center</div>
        <h1 id="helpTitle" class="display text-[clamp(40px,6vw,76px)]" tabindex="-1" data-page-title>How can we help?</h1>
        <form role="search" class="search mt-8 h-16 bg-surface! text-on-surface max-w-xl" id="helpSearchForm">
          <span class="ms text-on-surface-variant" aria-hidden="true">search</span>
          <input id="helpSearch" type="search" placeholder="Search questions, e.g. refunds" aria-label="Search help articles" aria-controls="faqList" autocomplete="off" />
          <button type="button" class="ibtn v-standard sl spring" id="helpClear" aria-label="Clear search" hidden><span class="ms" aria-hidden="true">close</span></button>
        </form>
        <div class="flex flex-wrap gap-2 mt-4 text-sm" aria-label="Popular searches">
          <span class="opacity-75 py-1.5">Popular:</span>
          ${['refund', 'payout', 'two-factor', 'import'].map(t => `<button type="button" class="chip sl spring bg-surface/50! shadow-none!" data-q="${t}">${t}</button>`).join('')}
        </div>
      </div>
    </section>

    <section class="lg:col-span-12" aria-labelledby="topicsTitle">
      <h2 id="topicsTitle" class="headline text-2xl mt-4 mb-4 px-1">Browse by topic</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3" id="topics">
        ${D.topics.map(t => `
          <button type="button" class="topic card spring sl text-left bg-surface-container-low hover:bg-surface-container p-5 flex items-center gap-4 " data-topic="${t.key}" aria-pressed="false">
            <span class="hover-twist">${shapeIcon(t.icon, t.shape, t.tone, 56, 26)}</span>
            <span class="min-w-0 flex-1"><span class="block font-semibold text-lg">${t.title}</span><span class="block text-sm text-on-surface-variant">${t.desc}</span></span>
            <span class="ms text-on-surface-variant" aria-hidden="true">chevron_right</span>
          </button>`).join('')}
      </div>
    </section>

    <section class="card lg:col-span-8 bg-surface-container-low p-5 sm:p-7" aria-labelledby="faqTitle">
      <div class="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <h2 id="faqTitle" class="headline text-2xl">Frequently asked</h2>
        <span class="text-sm text-on-surface-variant" id="faqCount" aria-live="polite"></span>
      </div>
      <div class="acc" id="faqList"></div>
      <div id="faqEmpty" class="text-center py-12" hidden>
        <svg viewBox="0 0 48 48" class="w-20 h-20 mx-auto" aria-hidden="true"><path data-shape="softBurst" fill="var(--md-secondary-container)"/></svg>
        <p class="font-semibold mt-4">No answers match that search.</p>
        <p class="text-sm text-on-surface-variant mt-1">Try different words, or ask us directly.</p>
        <a href="#/messages" class="btn btn-sm v-tonal sl spring mt-4"><span class="ms" aria-hidden="true">chat</span>Chat with support</a>
      </div>
    </section>

    <div class="lg:col-span-4 flex flex-col gap-4">
      <section class="card bg-tertiary-container text-on-tertiary-container p-7" aria-labelledby="contactTitle">
        <h2 id="contactTitle" class="headline text-2xl">Still stuck?</h2>
        <p class="opacity-80 mt-1 text-sm">Real people, usually replying within minutes.</p>
        <div class="xlist mt-5">
          <a href="#/messages" class="sl spring flex items-center gap-3 p-3 bg-surface/60"><span class="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">chat</span><span class="flex-1"><span class="block font-semibold">Live chat</span><span class="block text-xs opacity-75">Avg. reply 3 min</span></span><span class="ms" aria-hidden="true">arrow_forward</span></a>
          <a href="mailto:support@example.com" class="sl spring flex items-center gap-3 p-3 bg-surface/60"><span class="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">mail</span><span class="flex-1 min-w-0"><span class="block font-semibold">Email us</span><span class="block text-xs opacity-75 break-all">support@example.com</span></span><span class="ms" aria-hidden="true">arrow_forward</span></a>
          <a href="#/components" class="sl spring flex items-center gap-3 p-3 bg-surface/60"><span class="ms filled w-10 h-10 grid place-items-center rounded-full bg-tertiary text-on-tertiary" aria-hidden="true">menu_book</span><span class="flex-1"><span class="block font-semibold">Docs & components</span><span class="block text-xs opacity-75">Everything in the UI kit</span></span><span class="ms" aria-hidden="true">arrow_forward</span></a>
        </div>
      </section>
      <section class="card bg-surface-container-low p-7" aria-labelledby="kbdTitle">
        <h2 id="kbdTitle" class="headline text-2xl mb-4">Keyboard shortcuts</h2>
        <table class="w-full text-sm">
          <caption class="sr-only">Keyboard shortcuts</caption>
          <thead class="sr-only"><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
          <tbody>
            ${D.shortcuts.map(s => `<tr class="border-b border-outline-variant last:border-0"><td class="py-2.5 pr-3 whitespace-nowrap align-top">${s.keys.map(k => `<kbd class="kbd">${k}</kbd>`).join(' ')}${s.alt ? `<span class="sr-only"> (or ${s.alt})</span>` : ''}</td><td class="py-2.5 text-on-surface-variant">${s.action}</td></tr>`).join('')}
          </tbody>
        </table>
      </section>
    </div>
  </div>`;
  hydrate(main, ctx);

  const input = $('#helpSearch', main), list = $('#faqList', main), clear = $('#helpClear', main);
  let topic = null;
  const topicName = k => D.topics.find(t => t.key === k)?.title;

  function renderFaq() {
    const q = input.value.trim().toLowerCase();
    const items = D.faqs.filter(f => (!topic || f.topic === topic) && (!q || (f.q + ' ' + f.a).toLowerCase().includes(q)));
    list.innerHTML = items.map((f, i) => `
      <details ${q && i === 0 ? 'open' : ''}>
        <summary><span class="ms text-primary" aria-hidden="true">help</span><span class="flex-1">${mark(f.q, q)}</span><span class="ms chev" aria-hidden="true">expand_more</span></summary>
        <div class="acc-body">${mark(f.a, q)}</div>
      </details>`).join('');
    $('#faqEmpty', main).hidden = items.length > 0;
    const label = `${items.length} ${items.length === 1 ? 'answer' : 'answers'}${topic ? ' in ' + topicName(topic) : ''}`;
    $('#faqCount', main).textContent = label;
    clear.hidden = !q;
    return label;
  }

  let t;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => announce(renderFaq()), 180); });
  ctx.cleanup(() => clearTimeout(t));
  $('#helpSearchForm', main).addEventListener('submit', e => { e.preventDefault(); announce(renderFaq()); $('#faqTitle', main).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  clear.addEventListener('click', () => { input.value = ''; renderFaq(); input.focus(); });
  $$('[data-q]', main).forEach(b => b.addEventListener('click', () => { input.value = b.dataset.q; announce(renderFaq()); }));
  $('#topics', main).addEventListener('click', e => {
    const b = e.target.closest('.topic'); if (!b) return;
    topic = topic === b.dataset.topic ? null : b.dataset.topic;
    $$('.topic', main).forEach(x => {
      const on = x.dataset.topic === topic;
      x.setAttribute('aria-pressed', on);
      x.classList.toggle('bg-secondary-container!', on);
      x.classList.toggle('rounded-lg!', on);
    });
    announce(renderFaq());
    if (topic) { const f = $('#faqTitle', main); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  renderFaq();
  $$('.topic', main).forEach((el, i) => enter(el, i));
}
