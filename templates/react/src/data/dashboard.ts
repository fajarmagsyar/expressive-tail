// Sample data for the dashboard. Replace with your API.
import type { ShapeName } from 'expressivetail';

export type Tone = 'primary' | 'secondary' | 'tertiary';
export type OrderStatus = 'paid' | 'shipped' | 'pending' | 'refunded';
export type Range = '7d' | '30d' | '90d' | '1y';

export interface Kpi {
  id: string; label: string; value: number; prefix?: string; suffix?: string; decimals?: number;
  delta: number; icon: string; shape: ShapeName; tone: Tone | 'surface'; spark: number[];
}
export interface Series { labels: string[]; values: number[]; target: number[] }
export interface TrafficSource { label: string; value: number; color: string; shape: ShapeName }
export interface Order { id: string; customer: string; product: string; amount: number; status: OrderStatus; date: string; shape: ShapeName; tone: Tone }
export interface Member { name: string; role: string; shape: ShapeName; tone: Tone; online: boolean }
export interface SystemMetric { label: string; value: number; icon: string }
export interface Task { title: string; due: string; done: boolean; tag: string }
export interface Activity { icon: string; text: string; time: string; tone: Tone }
export interface Product { name: string; sold: number; stock: number; shape: ShapeName; a: Tone; b: Tone }

export const kpis: Kpi[] = [
  { id: 'revenue', label: 'Revenue', value: 128430, prefix: '$', delta: 12.4, icon: 'payments', shape: 'cookie9', tone: 'primary', spark: [8, 10, 9, 13, 12, 15, 14, 18, 17, 21, 20, 24] },
  { id: 'orders', label: 'Orders', value: 3254, delta: 8.1, icon: 'shopping_bag', shape: 'flower8', tone: 'tertiary', spark: [12, 11, 14, 13, 16, 15, 17, 16, 19, 18, 21, 22] },
  { id: 'customers', label: 'New customers', value: 892, delta: -3.2, icon: 'group', shape: 'clover4', tone: 'secondary', spark: [20, 22, 21, 19, 20, 18, 19, 17, 18, 16, 17, 16] },
  { id: 'conversion', label: 'Conversion', value: 4.6, suffix: '%', decimals: 1, delta: 0.8, icon: 'bolt', shape: 'softBurst', tone: 'surface', spark: [3, 3.4, 3.2, 3.8, 3.6, 4, 3.9, 4.2, 4.1, 4.4, 4.3, 4.6] },
];

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const revenue: Record<Range, Series> = {
  '7d': { labels: days, values: [8.2, 11.4, 9.6, 14.1, 12.8, 17.6, 15.2], target: [10, 10.5, 11, 11.5, 12, 12.5, 13] },
  '30d': { labels: Array.from({ length: 15 }, (_, i) => `${i * 2 + 1}`), values: [22, 25, 21, 28, 31, 27, 34, 30, 36, 33, 38, 41, 37, 44, 47], target: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38] },
  '90d': { labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'], values: [61, 58, 66, 72, 69, 77, 81, 76, 88, 85, 93, 98], target: [60, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93] },
  '1y': { labels: months, values: [212, 238, 225, 261, 284, 270, 302, 318, 296, 335, 352, 381], target: [220, 230, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330] },
};

export const traffic: TrafficSource[] = [
  { label: 'Organic search', value: 42, color: 'var(--md-primary)', shape: 'cookie9' },
  { label: 'Social', value: 26, color: 'var(--md-tertiary)', shape: 'flower8' },
  { label: 'Direct', value: 19, color: 'var(--md-secondary)', shape: 'clover4' },
  { label: 'Referral', value: 13, color: 'var(--md-on-primary-container)', shape: 'pentagon' },
];

export const orders: Order[] = [
  { id: '#10482', customer: 'Mira Okafor', product: 'Aurora Desk Lamp', amount: 129.0, status: 'paid', date: 'Today, 09:41', shape: 'cookie9', tone: 'primary' },
  { id: '#10481', customer: 'Jonas Becker', product: 'Petal Lounge Chair', amount: 849.0, status: 'pending', date: 'Today, 08:15', shape: 'flower8', tone: 'tertiary' },
  { id: '#10480', customer: 'Sana Iqbal', product: 'Cloud Throw Blanket', amount: 74.5, status: 'shipped', date: 'Yesterday', shape: 'clover4', tone: 'secondary' },
  { id: '#10479', customer: 'Leo Martins', product: 'Orbit Wall Clock', amount: 59.9, status: 'refunded', date: 'Yesterday', shape: 'pentagon', tone: 'primary' },
  { id: '#10478', customer: 'Aiko Tanaka', product: 'Bloom Vase Set', amount: 112.0, status: 'paid', date: 'Dec 13', shape: 'sunny', tone: 'tertiary' },
  { id: '#10477', customer: 'Diego Ruiz', product: 'Pebble Side Table', amount: 239.0, status: 'shipped', date: 'Dec 13', shape: 'squircle', tone: 'secondary' },
  { id: '#10476', customer: 'Hana Kim', product: 'Aurora Desk Lamp', amount: 129.0, status: 'pending', date: 'Dec 12', shape: 'cookie6', tone: 'primary' },
  { id: '#10475', customer: 'Tom Ellis', product: 'Ripple Rug', amount: 410.0, status: 'paid', date: 'Dec 12', shape: 'burst12', tone: 'tertiary' },
];
export const statusMeta: Record<OrderStatus, { label: string; cls: 'ok' | 'idle' | 'warn' | 'err' }> = {
  paid: { label: 'Paid', cls: 'ok' },
  shipped: { label: 'Shipped', cls: 'idle' },
  pending: { label: 'Pending', cls: 'warn' },
  refunded: { label: 'Refunded', cls: 'err' },
};

export const team: Member[] = [
  { name: 'Mira Okafor', role: 'Head of Design', shape: 'cookie9', tone: 'primary', online: true },
  { name: 'Jonas Becker', role: 'Frontend Lead', shape: 'flower8', tone: 'tertiary', online: true },
  { name: 'Sana Iqbal', role: 'Growth', shape: 'clover4', tone: 'secondary', online: false },
  { name: 'Leo Martins', role: 'Support', shape: 'sunny', tone: 'primary', online: true },
];

export const system: SystemMetric[] = [
  { label: 'CPU', value: 0.42, icon: 'memory' },
  { label: 'Memory', value: 0.68, icon: 'developer_board' },
  { label: 'Storage', value: 0.81, icon: 'hard_drive' },
];

export const tasks: Task[] = [
  { title: 'Review Q4 campaign assets', due: 'Today', done: false, tag: 'Design' },
  { title: 'Approve refund for #10479', due: 'Today', done: false, tag: 'Support' },
  { title: 'Ship holiday landing page', due: 'Tomorrow', done: true, tag: 'Growth' },
  { title: 'Restock Aurora Desk Lamp', due: 'Fri', done: false, tag: 'Ops' },
];

// `text` may contain <b> markup; it is trusted, author-controlled sample content.
export const activity: Activity[] = [
  { icon: 'shopping_bag', text: '<b>Mira</b> placed order <b>#10482</b>', time: '2 min ago', tone: 'primary' },
  { icon: 'star', text: 'New 5-star review on <b>Petal Lounge Chair</b>', time: '24 min ago', tone: 'tertiary' },
  { icon: 'local_shipping', text: '<b>18 orders</b> handed to courier', time: '1 h ago', tone: 'secondary' },
  { icon: 'person_add', text: '<b>Aiko</b> joined the team', time: '3 h ago', tone: 'primary' },
];
export const activityFeed: Omit<Activity, 'time'>[] = [
  { icon: 'shopping_bag', text: '<b>Hana</b> placed order <b>#10483</b>', tone: 'primary' },
  { icon: 'favorite', text: '<b>Bloom Vase Set</b> was wishlisted 12×', tone: 'tertiary' },
  { icon: 'payments', text: 'Payout of <b>$4,210</b> sent', tone: 'secondary' },
];

export const products: Product[] = [
  { name: 'Aurora Desk Lamp', sold: 482, stock: 0.18, shape: 'cookie12', a: 'primary', b: 'tertiary' },
  { name: 'Petal Lounge Chair', sold: 311, stock: 0.62, shape: 'flower8', a: 'tertiary', b: 'secondary' },
  { name: 'Bloom Vase Set', sold: 276, stock: 0.44, shape: 'clover4', a: 'secondary', b: 'primary' },
];
