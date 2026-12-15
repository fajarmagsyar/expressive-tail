import type { ShapeName } from 'expressivetail';

export type SettingsTab = 'profile' | 'notifications' | 'appearance' | 'security' | 'billing';
export const tabs: { key: SettingsTab; label: string; icon: string }[] = [
  { key: 'profile', label: 'Profile', icon: 'person' },
  { key: 'notifications', label: 'Notifications', icon: 'notifications' },
  { key: 'appearance', label: 'Appearance', icon: 'palette' },
  { key: 'security', label: 'Security', icon: 'shield' },
  { key: 'billing', label: 'Billing', icon: 'credit_card' },
];

export const avatarShapes: ShapeName[] = ['sunny', 'cookie9', 'flower8', 'clover4', 'pentagon', 'squircle', 'softBurst', 'gem'];
/** "cookie9" → "cookie 9", "softBurst" → "soft burst" */
export const shapeLabel = (s: string) => s.replace(/(\d+)/, ' $1').replace(/([A-Z])/g, ' $1').toLowerCase();

export interface SwitchRowData { id: string; label: string; desc: string; on: boolean }
export const notificationGroups: { title: string; icon: string; rows: SwitchRowData[] }[] = [
  { title: 'Orders', icon: 'shopping_bag', rows: [
    { id: 'nNew', label: 'New orders', desc: 'Get notified the moment an order comes in.', on: true },
    { id: 'nRefund', label: 'Refund requests', desc: 'When a customer asks for money back.', on: true },
    { id: 'nShip', label: 'Shipping exceptions', desc: 'Delays, failed deliveries and returns.', on: true },
  ] },
  { title: 'Products', icon: 'inventory_2', rows: [
    { id: 'nStock', label: 'Low stock', desc: 'When a product drops below 25% of its usual stock.', on: true },
    { id: 'nReview', label: 'New reviews', desc: 'A daily digest of what customers are saying.', on: false },
  ] },
  { title: 'Team', icon: 'group', rows: [
    { id: 'nMention', label: 'Mentions', desc: 'When someone @mentions you in a note or chat.', on: true },
    { id: 'nJoin', label: 'New members', desc: 'When someone accepts an invite.', on: false },
  ] },
  { title: 'Marketing', icon: 'campaign', rows: [
    { id: 'nNews', label: 'Product news', desc: 'Occasional emails about new features.', on: false },
    { id: 'nTips', label: 'Tips & guides', desc: 'Short guides to grow your store.', on: false },
  ] },
];

export type ThemeChoice = 'light' | 'dark' | 'system';
export const themes: [ThemeChoice, string, string][] = [['light', 'Light', 'light_mode'], ['dark', 'Dark', 'dark_mode'], ['system', 'System', 'contrast']];

export const densityPreview = ['Mira Okafor', 'Jonas Becker', 'Sana Iqbal'];

export const sessions = [
  { id: 'mac', icon: 'laptop_mac', device: 'MacBook Pro · Chrome', where: 'Copenhagen · now', me: true },
  { id: 'iphone', icon: 'phone_iphone', device: 'iPhone 15 · Safari', where: 'Copenhagen · 2 h ago', me: false },
  { id: 'win', icon: 'desktop_windows', device: 'Windows PC · Edge', where: 'Berlin · 3 days ago', me: false },
];

export const plans: { key: string; name: string; price: number; desc: string; features: string[]; shape: ShapeName }[] = [
  { key: 'starter', name: 'Starter', price: 19, desc: 'For new shops finding their bloom.', features: ['1 staff seat', '500 orders / mo', 'Email support'], shape: 'cookie6' },
  { key: 'growth', name: 'Growth', price: 49, desc: 'Most popular for growing stores.', features: ['5 staff seats', 'Unlimited orders', 'Live chat support', 'Scheduled reports'], shape: 'flower8' },
  { key: 'scale', name: 'Scale', price: 129, desc: 'For teams shipping worldwide.', features: ['Unlimited seats', 'Multi-currency', 'Priority support', 'API access'], shape: 'burst12' },
];

export const invoices: [string, number, string][] = [
  ['Dec 1, 2026', 49, 'INV-2026-012'], ['Nov 1, 2026', 49, 'INV-2026-011'], ['Oct 1, 2026', 49, 'INV-2026-010'], ['Sep 1, 2026', 19, 'INV-2026-009'],
];

export const strengthLevels: [string, string][] = [
  ['Enter a new password', 'var(--md-outline)'], ['Weak', 'var(--md-error)'], ['Okay', 'var(--md-tertiary)'], ['Good', 'var(--md-secondary)'], ['Strong', 'var(--md-primary)'],
];
/** 0 (empty) … 4 (strong) */
export function passwordStrength(v: string) {
  if (!v) return 0;
  const score = +(v.length >= 8) + +(v.length >= 12) + +(/[A-Z]/.test(v) && /[a-z]/.test(v)) + +/\d/.test(v) + +/[^\w\s]/.test(v);
  return Math.min(4, Math.max(1, Math.ceil((score * 4) / 5)));
}
