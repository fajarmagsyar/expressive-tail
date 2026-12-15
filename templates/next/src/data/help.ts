import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';

export interface Topic { key: string; title: string; desc: string; icon: string; shape: ShapeName; tone: Tone }
export interface Faq { topic: string; q: string; a: string }
export interface Shortcut { keys: string[]; alt?: string; action: string }

export const topics: Topic[] = [
  { key: 'orders', title: 'Orders & shipping', desc: 'Fulfil, track and refund orders.', icon: 'local_shipping', shape: 'cookie9', tone: 'primary' },
  { key: 'payments', title: 'Payments & payouts', desc: 'Payout schedule, fees and taxes.', icon: 'payments', shape: 'flower8', tone: 'tertiary' },
  { key: 'products', title: 'Products & inventory', desc: 'Variants, stock alerts and imports.', icon: 'inventory_2', shape: 'clover4', tone: 'secondary' },
  { key: 'account', title: 'Account & security', desc: 'Team roles, 2FA and sessions.', icon: 'shield_person', shape: 'sunny', tone: 'primary' },
  { key: 'analytics', title: 'Analytics & reports', desc: 'Dashboards, exports, scheduled reports.', icon: 'monitoring', shape: 'pentagon', tone: 'tertiary' },
  { key: 'integrations', title: 'Apps & integrations', desc: 'Connect couriers, email and ads.', icon: 'extension', shape: 'gem', tone: 'secondary' },
];

export const faqs: Faq[] = [
  { topic: 'orders', q: 'How do I mark several orders as shipped at once?', a: 'Open Orders, tick the checkbox on each row (or the header checkbox to select the whole page) and choose “Mark shipped” in the floating toolbar that appears. Customers get a shipping email automatically.' },
  { topic: 'orders', q: 'Can I undo a deleted order?', a: 'Yes. Right after deleting, the snackbar at the bottom of the screen shows an Undo button for a few seconds. After that, deleted orders can be restored from Settings → Data for 30 days.' },
  { topic: 'orders', q: 'How are refunds processed?', a: 'Refunds go back to the original payment method. Card refunds usually appear within 5–10 business days, depending on the customer’s bank.' },
  { topic: 'payments', q: 'When do I get paid?', a: 'Payouts are sent every weekday for the funds that cleared two business days earlier. You can switch to weekly payouts in Settings → Billing.' },
  { topic: 'payments', q: 'Which currencies are supported?', a: 'You can sell in more than 130 currencies. Payouts are made in your store currency; conversion happens at the mid-market rate plus a 1% fee.' },
  { topic: 'products', q: 'How do low-stock alerts work?', a: 'When a product falls below 25% of its usual stock level, it’s flagged in Top products and you get a notification. Change the threshold per product in its inventory settings.' },
  { topic: 'products', q: 'Can I import products from a spreadsheet?', a: 'Yes. Go to Products → Add product → Import CSV. Download the template first so your columns match; images can be referenced by URL.' },
  { topic: 'account', q: 'How do I turn on two-factor authentication?', a: 'Open Settings → Security and switch on “Two-factor authentication”. Scan the QR code with an authenticator app and enter the 6-digit code to confirm.' },
  { topic: 'account', q: 'How do I invite a teammate?', a: 'Use the Create button → Invite member, or Settings → Team. Pick a role (Owner, Admin, Staff or Read-only); they get an email invite valid for 7 days.' },
  { topic: 'analytics', q: 'Can I schedule a report to be emailed?', a: 'Create a report from the dashboard (New report), switch on “Email me when ready”, then open it from Analytics and choose a schedule: daily, weekly or monthly.' },
  { topic: 'analytics', q: 'Why don’t my numbers match my payment provider?', a: 'Analytics counts orders when they’re placed; payment providers count when funds settle. Refunds and time zones can also shift numbers between days.' },
  { topic: 'integrations', q: 'Which couriers can I connect?', a: 'Most major couriers are supported through Apps → Shipping. Once connected, tracking numbers sync to orders automatically.' },
];

export const shortcuts: Shortcut[] = [
  { keys: ['⌘', 'K'], alt: 'Ctrl K', action: 'Focus search' },
  { keys: ['Enter'], action: 'Run search (opens Orders)' },
  { keys: ['Esc'], action: 'Close dialog, sheet, menu or tooltip' },
  { keys: ['Tab'], action: 'Move between controls (focus stays inside open dialogs)' },
  { keys: ['↑', '↓'], action: 'Move between menu items' },
  { keys: ['←', '→'], action: 'Switch tabs' },
  { keys: ['Space'], action: 'Toggle checkbox, switch or chip' },
];
