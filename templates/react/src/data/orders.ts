// Generated sample orders (deterministic). Replace with your API.
import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'refunded';
export interface CatalogItem { name: string; price: number }
export interface OrderItem extends CatalogItem { qty: number }
export interface FullOrder {
  id: string; customer: string; email: string; city: string;
  items: OrderItem[]; subtotal: number; shipping: number; amount: number;
  status: OrderStatus; date: Date; payment: string; shape: ShapeName; tone: Tone;
}

const first = ['Mira', 'Jonas', 'Sana', 'Leo', 'Aiko', 'Diego', 'Hana', 'Tom', 'Priya', 'Omar', 'Elena', 'Kofi', 'Lucía', 'Noah', 'Yuki', 'Amara', 'Felix', 'Zara', 'Mateo', 'Ines'];
const last = ['Okafor', 'Becker', 'Iqbal', 'Martins', 'Tanaka', 'Ruiz', 'Kim', 'Ellis', 'Nair', 'Haddad', 'Rossi', 'Mensah', 'Torres', 'Wright', 'Sato', 'Diallo', 'Weber', 'Khan', 'Silva', 'Costa'];
const cities = ['Berlin', 'Lisbon', 'Austin', 'Osaka', 'Lagos', 'Toronto', 'Madrid', 'Seoul', 'Leeds', 'Mumbai'];
export const catalog: CatalogItem[] = [
  { name: 'Aurora Desk Lamp', price: 129 }, { name: 'Petal Lounge Chair', price: 849 }, { name: 'Cloud Throw Blanket', price: 74.5 },
  { name: 'Orbit Wall Clock', price: 59.9 }, { name: 'Bloom Vase Set', price: 112 }, { name: 'Pebble Side Table', price: 239 },
  { name: 'Ripple Rug', price: 410 }, { name: 'Halo Pendant', price: 189 }, { name: 'Fern Planter', price: 44 }, { name: 'Dune Cushion', price: 38 },
];
const SHAPES: ShapeName[] = ['cookie9', 'flower8', 'clover4', 'sunny', 'pentagon', 'squircle', 'cookie6', 'softBurst', 'gem', 'cookie12'];
const TONES: Tone[] = ['primary', 'tertiary', 'secondary'];
const STATUSES: OrderStatus[] = ['paid', 'paid', 'paid', 'shipped', 'shipped', 'pending', 'pending', 'refunded'];

/** A fixed moment used for the server render; the client rebases dates to "now" after mount. */
export const SEED_NOW = Date.UTC(2025, 11, 15, 12, 0, 0);

/** Build the sample orders relative to `now` (ms). Same seed → same orders, only the dates shift. */
export function buildOrders(now: number): FullOrder[] {
  let seed = 20251215;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = <T,>(a: T[]) => a[Math.floor(rng() * a.length)];
  return Array.from({ length: 42 }, (_, i) => {
    const f = pick(first), l = pick(last);
    const n = 1 + Math.floor(rng() * 3);
    const items = Array.from({ length: n }, () => { const p = pick(catalog); return { ...p, qty: 1 + Math.floor(rng() * 2) }; });
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const shipping = subtotal > 200 ? 0 : 9.9;
    const date = new Date(now - (i * 1.35 + rng()) * 864e5);
    return {
      id: '#' + (10482 - i),
      customer: `${f} ${l}`,
      email: `${f}.${l}`.toLowerCase().replace(/[^a-z.]/g, '') + '@mail.com',
      city: pick(cities),
      items, subtotal, shipping, amount: +(subtotal + shipping).toFixed(2),
      status: i === 0 ? 'paid' : pick(STATUSES),
      date,
      payment: pick(['Visa •• 4242', 'Mastercard •• 8812', 'PayPal', 'Apple Pay']),
      shape: SHAPES[i % SHAPES.length], tone: TONES[i % 3],
    };
  });
}

export const statusMeta: Record<OrderStatus, { label: string; cls: 'ok' | 'warn' | 'err' | 'idle'; step: number }> = {
  pending: { label: 'Pending', cls: 'warn', step: 0 },
  paid: { label: 'Paid', cls: 'ok', step: 1 },
  shipped: { label: 'Shipped', cls: 'idle', step: 2 },
  refunded: { label: 'Refunded', cls: 'err', step: 1 },
};
