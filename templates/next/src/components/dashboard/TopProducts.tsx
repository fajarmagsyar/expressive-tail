'use client';

import { products } from '../../data/dashboard';
import { Button, IconButton, TONE, WavyLinear, useSnackbar } from '../ui';

export function TopProducts() {
  const snack = useSnackbar();
  return (
    <section className="card sm:col-span-1 lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h2 className="headline text-2xl">Top products</h2>
        <IconButton icon="more_vert" label="More" />
      </div>
      <div className="flex flex-col gap-4">
        {products.map((p, i) => {
          const low = p.stock < 0.25;
          return (
            <div key={p.name} className="flex items-center gap-4">
              <svg viewBox="0 0 1 1" className="w-16 h-16 flex-none hover-twist" aria-hidden="true">
                <g clipPath={`url(#clip-${p.shape})`}>
                  <rect width="1" height="1" fill={TONE[p.a].fill} /><circle cx=".72" cy=".3" r=".3" fill={TONE[p.b].strong} /><rect y=".64" width="1" height=".4" fill={TONE[p.a].strong} />
                </g>
              </svg>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2"><span className="font-semibold truncate">{p.name}</span><span className="text-xs text-on-surface-variant whitespace-nowrap">{p.sold} sold</span></div>
                <WavyLinear value={p.stock} delay={400 + i * 120} amplitude={2.2} wavelength={28} color={low ? 'var(--md-tertiary)' : 'var(--md-primary)'} className="mt-1.5" label={`${p.name} stock`} />
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className={low ? 'text-tertiary font-bold' : 'text-on-surface-variant'}>{Math.round(p.stock * 100)}% in stock{low ? ' · low' : ''}</span>
                  {low && <Button size="xs" variant="tonal" className="h-7! flex-none" onClick={() => snack(`Restock order sent for ${p.name}`)}>Restock</Button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
