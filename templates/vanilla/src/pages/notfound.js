import { morph } from 'expressivetail';
import { $, hydrate } from '../lib/ui.js';

export const title = 'Page not found';

const BIG = ['cookie12', 'flower8', 'clover8', 'softBurst', 'sunny', 'squircle', 'cookie9'];
const SMALL = ['sunny', 'clover4', 'gem', 'pentagon', 'cookie6'];

export default function render(main, ctx) {
  main.innerHTML = `
  <section class="min-h-[calc(100vh-150px)] grid place-items-center py-8">
    <div class="text-center w-full max-w-xl">
      <div class="relative mx-auto w-[min(340px,78vw)] aspect-square @container" aria-hidden="true">
        <svg viewBox="0 0 400 400" class="absolute inset-0 w-full h-full overflow-visible">
          <g class="spin-slow"><path id="nfA" fill="var(--md-primary-container)"/></g>
          <g class="spin-rev"><path id="nfB" fill="var(--md-tertiary)"/></g>
        </svg>
        <div class="absolute inset-0 grid place-items-center"><span class="display text-[clamp(64px,36cqi,150px)] text-on-primary-container">404</span></div>
      </div>
      <h1 class="display text-[clamp(32px,5vw,52px)] mt-6" tabindex="-1" data-page-title>This page wandered off.</h1>
      <p class="text-on-surface-variant mt-3 text-lg">The link may be broken or the page may have moved. Let’s get you somewhere useful.</p>
      <div class="flex flex-wrap justify-center gap-3 mt-8">
        <a href="#/" class="btn btn-md v-filled sl spring"><span class="ms" aria-hidden="true">home</span>Back to dashboard</a>
        <a href="#/help" class="btn btn-md v-tonal sl spring"><span class="ms" aria-hidden="true">help</span>Visit help</a>
      </div>
      <nav aria-label="Popular pages" class="mt-10">
        <div class="label-caps mb-3">Popular pages</div>
        <div class="flex flex-wrap justify-center gap-2">
          <a href="#/orders" class="chip sl spring"><span class="ms text-[18px] mr-2" aria-hidden="true">receipt_long</span>Orders</a>
          <a href="#/products" class="chip sl spring"><span class="ms text-[18px] mr-2" aria-hidden="true">inventory_2</span>Products</a>
          <a href="#/messages" class="chip sl spring"><span class="ms text-[18px] mr-2" aria-hidden="true">forum</span>Messages</a>
          <a href="#/calendar" class="chip sl spring"><span class="ms text-[18px] mr-2" aria-hidden="true">calendar_month</span>Calendar</a>
        </div>
      </nav>
    </div>
  </section>`;
  hydrate(main, ctx);
  const a = morph($('#nfA', main), { shape: BIG[0], cx: 200, cy: 200, r: 175 });
  const b = morph($('#nfB', main), { shape: SMALL[0], cx: 338, cy: 66, r: 46 });
  let i = 0;
  const t = setInterval(() => { i++; a.to(BIG[i % BIG.length]); setTimeout(() => b.to(SMALL[i % SMALL.length]), 120); }, 2400);
  ctx.cleanup(() => { clearInterval(t); a.destroy(); b.destroy(); });
}
