// Sample conversations for the Messages page. Replace with your API.
import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';

export interface Art { shape: ShapeName; a: Tone; b: Tone }
export interface Message {
  /** 'me', 'them', or a member name in group chats. */
  from: string;
  text: string;
  time: string;
  day: string;
  read?: boolean;
  type?: 'image';
  art?: Art;
  reactions?: string[];
}
export interface Conversation {
  id: string; name: string; role: string; shape: ShapeName; tone: Tone; online: boolean; unread: number; group?: boolean;
  email: string; phone: string; location: string;
  messages: Message[];
}

const today = 'Today', yday = 'Yesterday';

export const conversations: Conversation[] = [
  {
    id: 'mira', name: 'Mira Okafor', role: 'Head of Design', shape: 'cookie9', tone: 'primary', online: true, unread: 2,
    email: 'mira@bloom.store', phone: '+1 415 555 0142', location: 'San Francisco',
    messages: [
      { from: 'them', text: 'Morning! Did you get a chance to look at the holiday banners?', time: '9:02', day: yday },
      { from: 'me', text: 'Yes! The petal one is gorgeous 🌸', time: '9:10', day: yday, read: true },
      { from: 'me', text: 'Can we try it with the tertiary pink as the background?', time: '9:10', day: yday, read: true },
      { from: 'them', text: 'On it. I also explored a version with the cookie shape as a mask', time: '9:31', day: yday },
      { from: 'them', type: 'image', text: 'banner-v3.png', art: { shape: 'flower8', a: 'tertiary', b: 'primary' }, time: '9:32', day: yday, reactions: ['😍', '🔥'] },
      { from: 'me', text: 'That is the one. Ship it!', time: '9:40', day: yday, read: true },
      { from: 'them', text: 'Shipped ✨ Conversion is already up on the landing page', time: '8:58', day: today },
      { from: 'them', text: 'Want me to roll it out to email too?', time: '8:59', day: today },
    ],
  },
  {
    id: 'jonas', name: 'Jonas Becker', role: 'Frontend Lead', shape: 'flower8', tone: 'tertiary', online: true, unread: 1,
    email: 'jonas@bloom.store', phone: '+49 30 5555 0199', location: 'Berlin',
    messages: [
      { from: 'me', text: 'How is the checkout refactor going?', time: '16:20', day: yday, read: true },
      { from: 'them', text: 'Almost there, just wiring the new split button for payment methods', time: '16:41', day: yday },
      { from: 'them', text: 'PR is up for review 🙏', time: '8:15', day: today },
    ],
  },
  {
    id: 'growth', name: 'Growth squad', role: '4 members', shape: 'clover4', tone: 'secondary', group: true, online: false, unread: 0,
    email: 'growth@bloom.store', phone: '—', location: 'Remote',
    messages: [
      { from: 'Sana', text: 'Weekly numbers are in: +12.4% revenue 🎉', time: '11:03', day: yday },
      { from: 'Leo', text: 'Huge. Support tickets are down too', time: '11:09', day: yday },
      { from: 'me', text: 'Amazing work everyone. Pizza on Friday?', time: '11:15', day: yday, read: true },
      { from: 'Sana', text: 'YES', time: '11:16', day: yday, reactions: ['🍕'] },
    ],
  },
  {
    id: 'sana', name: 'Sana Iqbal', role: 'Growth', shape: 'sunny', tone: 'primary', online: false, unread: 0,
    email: 'sana@bloom.store', phone: '+44 20 5555 0110', location: 'London',
    messages: [
      { from: 'them', text: 'Can you approve the new referral campaign budget?', time: 'Mon', day: 'Monday' },
      { from: 'me', text: 'Approved! Go wild', time: 'Mon', day: 'Monday', read: true },
    ],
  },
  {
    id: 'leo', name: 'Leo Martins', role: 'Support', shape: 'pentagon', tone: 'tertiary', online: true, unread: 0,
    email: 'leo@bloom.store', phone: '+351 21 555 0123', location: 'Lisbon',
    messages: [
      { from: 'them', text: 'Customer #10479 asked for a refund on the wall clock', time: 'Sun', day: 'Sunday' },
      { from: 'them', text: 'Arrived with a cracked face 😕', time: 'Sun', day: 'Sunday' },
    ],
  },
  {
    id: 'aiko', name: 'Aiko Tanaka', role: 'Photographer', shape: 'squircle', tone: 'secondary', online: false, unread: 0,
    email: 'aiko@studio.jp', phone: '+81 3 5555 0177', location: 'Tokyo',
    messages: [
      { from: 'them', type: 'image', text: 'lookbook-cover.jpg', art: { shape: 'cookie12', a: 'primary', b: 'tertiary' }, time: 'Dec 10', day: 'December 10' },
      { from: 'them', text: 'First pass of the winter lookbook!', time: 'Dec 10', day: 'December 10' },
    ],
  },
];

export const replies = [
  'Sounds great, on it! 🚀',
  'Love that idea 💜',
  'Give me 10 minutes and I will send it over',
  'Haha, absolutely',
  'Can we sync on this tomorrow morning?',
  'Done ✅',
];

export const sharedMedia: Art[] = [
  { shape: 'cookie9', a: 'primary', b: 'tertiary' },
  { shape: 'flower8', a: 'tertiary', b: 'secondary' },
  { shape: 'clover4', a: 'secondary', b: 'primary' },
  { shape: 'sunny', a: 'primary', b: 'secondary' },
  { shape: 'pentagon', a: 'tertiary', b: 'primary' },
  { shape: 'squircle', a: 'secondary', b: 'tertiary' },
];
