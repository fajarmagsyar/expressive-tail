import type { Conversation } from '../../data/messages';

export const lastOf = (c: Conversation) => c.messages[c.messages.length - 1];
export const preview = (c: Conversation) => {
  const m = lastOf(c);
  const who = m.from === 'me' ? 'You: ' : c.group ? m.from + ': ' : '';
  return who + (m.type === 'image' ? '📷 Photo' : m.text);
};
export const presence = (c: Conversation) => (c.group ? c.role : c.online ? 'Online' : 'Last seen recently');
