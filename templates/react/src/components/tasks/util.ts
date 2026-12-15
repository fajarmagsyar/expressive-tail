import { columns, people, type Card, type ColId, type Person } from '../../data/tasks';

export const person = (n: string): Person => people.find(p => p.name === n) ?? { name: n, shape: 'cookie6', tone: 'secondary' };
export const colOf = (id: ColId) => columns.find(c => c.id === id)!;
export const progress = (c: Card) => (c.checklist.length ? c.checklist.filter(i => i.done).length / c.checklist.length : 0);

/** Return a new array with card `id` moved into `col`, before `beforeId` (or after that column's last card). */
export function moveCard(cards: Card[], id: string, col: ColId, beforeId: string | null = null): Card[] {
  const i = cards.findIndex(c => c.id === id);
  if (i < 0) return cards;
  const next = cards.slice();
  const [card] = next.splice(i, 1);
  const moved = { ...card, col };
  let at = beforeId ? next.findIndex(c => c.id === beforeId) : -1;
  if (at < 0) {
    let last = -1;
    next.forEach((c, k) => { if (c.col === col) last = k; });
    at = last < 0 ? next.length : last + 1;
  }
  next.splice(at, 0, moved);
  return next;
}
