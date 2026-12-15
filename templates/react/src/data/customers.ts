// Generated sample customers (deterministic). Replace with your API.
export type Segment = 'vip' | 'new' | 'risk';
export interface Customer {
  id: string; name: string; email: string; phone: string; city: string;
  orders: number; spent: number; sinceDays: number; lastSeenDays: number; tags: Segment[];
}

const rng = (seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647))(4242);
const first = ['Mira', 'Jonas', 'Sana', 'Leo', 'Aiko', 'Diego', 'Hana', 'Tom', 'Priya', 'Omar', 'Elena', 'Kofi', 'Lucía', 'Noah', 'Yuki', 'Amara', 'Felix', 'Zara', 'Mateo', 'Ines', 'Ravi', 'Chloé', 'Tariq', 'Freya'];
const last = ['Okafor', 'Becker', 'Iqbal', 'Martins', 'Tanaka', 'Ruiz', 'Kim', 'Ellis', 'Nair', 'Haddad', 'Rossi', 'Mensah', 'Torres', 'Wright', 'Sato', 'Diallo', 'Weber', 'Khan', 'Silva', 'Costa', 'Patel', 'Moreau', 'Aziz', 'Lund'];
const cities = ['Berlin, DE', 'Lisbon, PT', 'Austin, US', 'Osaka, JP', 'Lagos, NG', 'Toronto, CA', 'Madrid, ES', 'Seoul, KR', 'Leeds, UK', 'Mumbai, IN'];

export const customers: Customer[] = first.map((f, i) => {
  const l = last[(i * 7) % last.length];
  const orders = 1 + Math.floor(rng() ** 2 * 38);
  const spent = Math.round(orders * (60 + rng() * 140));
  const sinceDays = Math.floor(rng() * 700);
  const lastSeenDays = Math.floor(rng() ** 1.6 * 90);
  const tags: Segment[] = [];
  if (spent > 2500) tags.push('vip');
  if (sinceDays < 45) tags.push('new');
  if (lastSeenDays > 50) tags.push('risk');
  return {
    id: 'c' + (i + 1), name: `${f} ${l}`,
    email: `${f}.${l}`.toLowerCase().replace(/[^a-z.]/g, '') + '@mail.com',
    phone: `+1 555 0${100 + i}`,
    city: cities[i % cities.length], orders, spent, sinceDays, lastSeenDays, tags,
  };
});

export const segments: Record<Segment, { label: string; cls: 'ok' | 'idle' | 'warn'; icon: string }> = {
  vip: { label: 'VIP', cls: 'ok', icon: 'workspace_premium' },
  new: { label: 'New', cls: 'idle', icon: 'fiber_new' },
  risk: { label: 'At risk', cls: 'warn', icon: 'trending_down' },
};
