'use client';

import { useEffect, useRef } from 'react';
import { shapePath, wavyLinear } from 'expressivetail';
import { statusMeta, type FullOrder } from '../../data/orders';
import { Avatar, Button, Icon, IconButton, Sheet, StatusPill } from '../ui';
import { money } from './util';

const STEPS: [string, string][] = [['Ordered', 'shopping_bag'], ['Paid', 'payments'], ['Shipped', 'local_shipping'], ['Delivered', 'home']];
const ART = [['cookie12', 'primary', 'tertiary'], ['flower8', 'tertiary', 'primary'], ['clover4', 'secondary', 'primary']];
const when = (d: Date) => d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

/** Fulfilment wave: built when the sheet opens, springs to the order's step, destroyed on close. */
function FulfilWave({ open, step, shipped, refunded }: { open: boolean; step: number; shipped: boolean; refunded: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!open || !ref.current) return;
    const w = wavyLinear(ref.current, { value: 0, stroke: 4, color: refunded ? 'var(--md-error)' : 'var(--md-primary)' });
    const t = setTimeout(() => w.set(step / 3 + (shipped ? 1 / 6 : 0)), 260);
    return () => { clearTimeout(t); w.destroy(); };
  }, [open, step, shipped, refunded]);
  return (
    <svg ref={ref} className="absolute left-5 right-5 top-[12px] h-4" style={{ width: 'calc(100% - 40px)' }} role="progressbar" aria-label="Fulfilment"
      aria-valuemin={0} aria-valuemax={3} aria-valuenow={step} aria-valuetext={refunded ? 'Refunded' : STEPS[step][0]} />
  );
}

export function OrderSheet({ order, open, onClose, onShip, onRefund, onPrint, navigate }: {
  order: FullOrder | null; open: boolean; onClose: () => void; onShip: () => void; onRefund: () => void; onPrint: () => void; navigate: (to: string) => void;
}) {
  const o = order;
  const s = o ? statusMeta[o.status] : null;
  const refunded = o?.status === 'refunded';
  return (
    <Sheet open={open} onClose={onClose} labelledBy="osTitle">
      {o && s && <>
        <div className="p-6 pb-4 flex items-start gap-3 sticky top-0 bg-surface-container-low z-10">
          <div className="flex-1 min-w-0">
            <div className="label-caps">Order</div>
            <h2 id="osTitle" className="display text-[40px] mt-1">{o.id}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2"><StatusPill status={s.cls}>{s.label}</StatusPill><span className="text-sm text-on-surface-variant">{when(o.date)}</span></div>
          </div>
          <IconButton icon="close" label="Close order details" size="md" data-tip="Close" onClick={onClose} />
        </div>
        <div className="px-6 pb-6 flex flex-col gap-5">
          <section className="rounded-lg bg-surface-container p-5" aria-label="Fulfilment progress">
            <div className="relative">
              <FulfilWave open={open} step={s.step} shipped={o.status === 'shipped'} refunded={refunded} />
              <ol className="relative flex justify-between">
                {STEPS.map(([label, icon], i) => {
                  const done = i <= s.step && !(refunded && i > 0);
                  const cur = i === s.step;
                  const fill = done ? (refunded && cur ? 'var(--md-error)' : 'var(--md-primary)') : 'var(--md-surface-container-highest)';
                  const ink = done ? (refunded && cur ? 'var(--md-on-error)' : 'var(--md-on-primary)') : 'var(--md-on-surface-variant)';
                  return (
                    <li key={label} className="flex flex-col items-center gap-2 w-10">
                      <span className={`step-node relative w-10 h-10 grid place-items-center transition-[scale] duration-(--sd) ease-spring ${cur ? 'scale-110' : ''}`}>
                        <svg viewBox="0 0 48 48" className={`absolute inset-0 w-10 h-10 ${cur ? 'spin-slow' : ''}`} aria-hidden="true"><path d={shapePath(cur ? 'cookie9' : 'circle')} fill={fill} /></svg>
                        <Icon name={refunded && cur ? 'undo' : done && !cur ? 'check' : icon} filled className="relative text-[20px]" style={{ color: ink }} />
                      </span>
                      <span className={`text-xs font-semibold whitespace-nowrap ${done ? '' : 'text-on-surface-variant'}`}>{refunded && i === 1 ? 'Refunded' : label}<span className="sr-only">{done ? ', complete' : ', pending'}</span></span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          <section className="flex items-center gap-3 rounded-lg bg-surface-container p-4" aria-label="Customer">
            <Avatar name={o.customer} shape={o.shape} tone={o.tone} className="w-12 h-12" />
            <div className="flex-1 min-w-0"><div className="font-semibold truncate">{o.customer}</div><div className="text-sm text-on-surface-variant truncate">{o.email} · {o.city}</div></div>
            <a className="ibtn v-tonal sl spring" href="/messages" onClick={e => { e.preventDefault(); navigate('/messages'); }} aria-label={`Message ${o.customer}`} data-tip="Message"><Icon name="chat" /></a>
            <a className="ibtn v-tonal sl spring" href={`mailto:${o.email}`} aria-label={`Email ${o.customer}`} data-tip="Email"><Icon name="mail" /></a>
          </section>

          <section aria-labelledby="osItemsH">
            <h3 id="osItemsH" className="label-caps mb-2">Items</h3>
            <ul className="xlist">
              {o.items.map((it, i) => {
                const [shape, bg, dot] = ART[i % 3];
                return (
                  <li key={i} className="flex items-center gap-3 p-3 bg-surface-container-lowest">
                    <svg viewBox="0 0 1 1" className="w-12 h-12 flex-none" aria-hidden="true"><g clipPath={`url(#clip-${shape})`}><rect width="1" height="1" fill={`var(--md-${bg}-container)`} /><circle cx=".7" cy=".32" r=".28" fill={`var(--md-${dot})`} /></g></svg>
                    <div className="flex-1 min-w-0"><div className="font-medium truncate">{it.name}</div><div className="text-xs text-on-surface-variant">{it.qty} × {money(it.price, 2)}</div></div>
                    <span className="font-bold tabular-nums">{money(it.price * it.qty, 2)}</span>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-3 px-3 text-sm grid grid-cols-[1fr_auto] gap-y-1.5">
              <dt className="text-on-surface-variant">Subtotal</dt><dd className="text-right tabular-nums">{money(o.subtotal, 2)}</dd>
              <dt className="text-on-surface-variant">Shipping</dt><dd className="text-right tabular-nums">{o.shipping ? money(o.shipping, 2) : 'Free'}</dd>
              <dt className="font-bold text-base pt-1">Total</dt><dd className="text-right font-bold text-base pt-1 tabular-nums">{money(o.amount, 2)}</dd>
              <dt className="text-on-surface-variant">Paid with</dt><dd className="text-right">{o.payment}</dd>
            </dl>
          </section>

          <section aria-labelledby="osTimeH">
            <h3 id="osTimeH" className="label-caps mb-3">Timeline</h3>
            <ol className="relative flex flex-col gap-4 pl-1">
              <span className="absolute left-[15px] top-3 bottom-3 w-0.5 bg-outline-variant rounded-full" aria-hidden="true" />
              {([
                ['shopping_bag', 'Order placed', o.date],
                ...(s.step >= 1 ? [['payments', `Payment captured · ${o.payment}`, new Date(o.date.getTime() + 6e5)]] : []),
                ...(o.status === 'shipped' ? [['local_shipping', 'Handed to courier', new Date(o.date.getTime() + 864e5)]] : []),
                ...(refunded ? [['undo', 'Refund issued', new Date(o.date.getTime() + 2 * 864e5)]] : []),
              ] as [string, string, Date][]).reverse().map(([icon, text, d]) => (
                <li key={text} className="relative flex items-start gap-3">
                  <span className="relative z-10 w-8 h-8 rounded-full grid place-items-center bg-secondary-container text-on-secondary-container flex-none" aria-hidden="true"><Icon name={icon} className="text-[18px]" /></span>
                  <div className="pt-1"><div className="text-sm font-medium">{text}</div><div className="text-xs text-on-surface-variant">{when(d)}</div></div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="mt-auto p-4 sticky bottom-0 bg-surface-container-low flex flex-wrap gap-2 justify-end border-t border-outline-variant">
          <Button variant="text" icon="print" onClick={onPrint}>Print</Button>
          <Button variant="outlined" icon="undo" disabled={refunded} onClick={onRefund}>Refund</Button>
          <Button variant="filled" icon="local_shipping" disabled={o.status !== 'paid'} onClick={onShip}>Mark shipped</Button>
        </div>
      </>}
    </Sheet>
  );
}
