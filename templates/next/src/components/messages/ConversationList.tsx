'use client';

import type { Conversation } from '../../data/messages';
import { IconButton, Icon, TabPanel, Tabs, useSnackbar } from '../ui';
import { ChatAvatar } from './ChatAvatar';
import { cn } from '../../lib/cn';
import { lastOf, preview } from './util';

export type ConvFilter = 'all' | 'unread' | 'groups';

export interface ConversationListProps {
  items: Conversation[];
  active: string;
  filter: ConvFilter;
  onFilter: (f: ConvFilter) => void;
  search: string;
  onSearch: (s: string) => void;
  onOpen: (id: string) => void;
}

const TAB_BASE = 'convTabs';

/** Left pane: page title, search, filter tabs, conversation list. */
export function ConversationList({ items, active, filter, onFilter, search, onSearch, onOpen }: ConversationListProps) {
  const snack = useSnackbar();
  return (
    <section className="msg-list card bg-surface-container-low flex flex-col min-h-0 overflow-hidden" aria-label="Conversations">
      <div className="p-5 pb-3 flex-none">
        <div className="flex items-center justify-between gap-2">
          <h1 className="display text-[40px] outline-none" tabIndex={-1} data-page-title>Messages</h1>
          <IconButton icon="edit_square" label="New message" size="md" variant="tonal" data-tip="New message" onClick={() => snack('New conversation started')} />
        </div>
        <label className="search h-12 mt-4 bg-surface-container-high!">
          <Icon name="search" className="text-on-surface-variant" />
          <input type="search" placeholder="Search conversations" aria-label="Search conversations" value={search} onChange={e => onSearch(e.target.value)} />
        </label>
        <Tabs<ConvFilter> pill className="mt-3" label="Filter conversations" idBase={TAB_BASE} value={filter} onChange={onFilter}
          items={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }, { value: 'groups', label: 'Groups' }]} />
      </div>
      <TabPanel idBase={TAB_BASE} value={filter} active className="flex-1 min-h-0 flex flex-col">
        <ul className="conv-ul flex-1 min-h-0 overflow-y-auto px-3 pb-3 flex flex-col gap-[3px]" role="list">
          {items.length ? items.map(c => (
            <li key={c.id}>
              <button type="button" className="conv sl spring w-full flex items-center gap-3 p-3 text-left" data-id={c.id} aria-current={c.id === active ? 'true' : undefined}
                aria-label={`${c.name}${c.unread ? `, ${c.unread} unread` : ''}${c.online ? ', online' : ''}. ${preview(c)}`} onClick={() => onOpen(c.id)}>
                <span className="relative flex-none">
                  <ChatAvatar name={c.name} shape={c.shape} tone={c.tone} className="w-12 h-12" />
                  {c.online && <span className="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full bg-primary ring-[3px] ring-surface-container-low" aria-hidden="true" />}
                </span>
                <span className="flex-1 min-w-0" aria-hidden="true">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn('font-semibold truncate', c.unread > 0 && 'text-on-surface')}>{c.name}</span>
                    <span className="text-xs text-on-surface-variant flex-none">{lastOf(c).time}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2 mt-0.5">
                    <span className={cn('text-sm truncate', c.unread ? 'font-semibold text-on-surface' : 'text-on-surface-variant')}>{preview(c)}</span>
                    {c.unread > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-primary text-on-primary text-xs font-bold grid place-items-center flex-none">{c.unread}</span>}
                  </span>
                </span>
              </button>
            </li>
          )) : <li className="p-8 text-center text-on-surface-variant">No conversations found</li>}
        </ul>
      </TabPanel>
    </section>
  );
}
