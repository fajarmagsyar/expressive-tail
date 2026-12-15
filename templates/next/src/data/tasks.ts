// Kanban sample data. Replace with your API.
import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';
import type { Tone4 } from '../components/calendar/tone';

export type ColId = 'todo' | 'doing' | 'review' | 'done';
export type Priority = 'high' | 'med' | 'low';
export interface Person { name: string; shape: ShapeName; tone: Tone }
export interface Column { id: ColId; name: string; tone: Tone; icon: string; shape: ShapeName }
export interface ChecklistItem { t: string; done: boolean }
export interface Card {
  id: string; col: ColId; title: string; desc: string; tags: string[]; priority: Priority; due: string;
  who: string[]; checklist: ChecklistItem[]; comments: number;
}

export const people: Person[] = [
  { name: 'Mira Okafor', shape: 'cookie9', tone: 'primary' },
  { name: 'Jonas Becker', shape: 'flower8', tone: 'tertiary' },
  { name: 'Sana Iqbal', shape: 'clover4', tone: 'secondary' },
  { name: 'Leo Martins', shape: 'sunny', tone: 'primary' },
];

export const columns: Column[] = [
  { id: 'todo', name: 'To do', tone: 'secondary', icon: 'radio_button_unchecked', shape: 'cookie6' },
  { id: 'doing', name: 'In progress', tone: 'primary', icon: 'progress_activity', shape: 'softBurst' },
  { id: 'review', name: 'Review', tone: 'tertiary', icon: 'rate_review', shape: 'flower8' },
  { id: 'done', name: 'Done', tone: 'primary', icon: 'task_alt', shape: 'clover4' },
];

/** "+Item" marks a done checklist item. */
const cl = (...items: string[]): ChecklistItem[] => items.map(t => ({ t: t.replace(/^\+/, ''), done: t.startsWith('+') }));

export const cards: Card[] = [
  { id: 't1', col: 'todo', title: 'Holiday gift guide landing page', desc: 'Curated picks under $50, $100 and $250 with shape-masked product shots.', tags: ['Growth', 'Design'], priority: 'high', due: 'Dec 18', who: ['Mira Okafor', 'Jonas Becker'], checklist: cl('Wireframe', 'Copy draft', 'Product picks', 'QA on mobile'), comments: 4 },
  { id: 't2', col: 'todo', title: 'Restock Aurora Desk Lamp', desc: 'Only 18% left. Place a PO with the supplier for 400 units.', tags: ['Ops'], priority: 'high', due: 'Dec 16', who: ['Leo Martins'], checklist: cl('Confirm quantity', 'Send PO'), comments: 1 },
  { id: 't3', col: 'todo', title: 'Write January newsletter', desc: '', tags: ['Content'], priority: 'low', due: 'Jan 3', who: ['Sana Iqbal'], checklist: [], comments: 0 },
  { id: 't4', col: 'doing', title: 'Checkout split button for payment methods', desc: 'Primary: card. Trailing menu: Apple Pay, PayPal, bank transfer.', tags: ['Frontend'], priority: 'med', due: 'Dec 17', who: ['Jonas Becker'], checklist: cl('+Component', '+States', 'Tests', 'Analytics events'), comments: 7 },
  { id: 't5', col: 'doing', title: 'Winter lookbook photo selects', desc: 'Pick 24 hero images from the shoot, export in 3 crops.', tags: ['Design'], priority: 'med', due: 'Dec 19', who: ['Mira Okafor', 'Sana Iqbal'], checklist: cl('+First pass', 'Final 24', 'Exports'), comments: 2 },
  { id: 't6', col: 'review', title: 'Refund policy update', desc: 'Extend returns window to 60 days for holiday orders.', tags: ['Support', 'Legal'], priority: 'med', due: 'Dec 15', who: ['Leo Martins', 'Mira Okafor'], checklist: cl('+Draft', '+Legal review', 'Publish'), comments: 3 },
  { id: 't7', col: 'review', title: 'Referral campaign creatives', desc: '', tags: ['Growth'], priority: 'low', due: 'Dec 20', who: ['Sana Iqbal'], checklist: cl('+Static', '+Animated', '+Copy'), comments: 5 },
  { id: 't8', col: 'done', title: 'Ship holiday landing page', desc: '', tags: ['Growth', 'Frontend'], priority: 'high', due: 'Dec 12', who: ['Jonas Becker', 'Mira Okafor'], checklist: cl('+Build', '+QA', '+Launch'), comments: 9 },
  { id: 't9', col: 'done', title: 'Black Friday recap deck', desc: '', tags: ['Content'], priority: 'low', due: 'Dec 5', who: ['Sana Iqbal'], checklist: [], comments: 2 },
];

export const priorities: Record<Priority, { label: string; icon: string; tone: Tone4 }> = {
  high: { label: 'High', icon: 'keyboard_double_arrow_up', tone: 'error' },
  med: { label: 'Medium', icon: 'drag_handle', tone: 'tertiary' },
  low: { label: 'Low', icon: 'keyboard_arrow_down', tone: 'secondary' },
};
