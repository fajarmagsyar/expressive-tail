'use client';

import { team } from '../../data/dashboard';
import { Avatar, Button, IconButton, useSnackbar } from '../ui';

export function TeamCard() {
  const snack = useSnackbar();
  return (
    <section className="card lg:col-span-4 bg-surface-container-low p-7 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div><h2 className="headline text-2xl">Team</h2><div className="text-sm text-on-surface-variant mt-1">{team.filter(m => m.online).length} online now</div></div>
        <Button variant="tonal" icon="person_add" onClick={() => snack('Invite link copied')}>Invite</Button>
      </div>
      <ul className="xlist">
        {team.map(m => (
          <li key={m.name} className="flex items-center gap-3 px-3 py-2.5 bg-surface-container-lowest">
            <div className="relative">
              <Avatar name={m.name} shape={m.shape} tone={m.tone} className="w-11 h-11" />
              <span className={`absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full ring-[3px] ring-surface-container-lowest ${m.online ? 'bg-primary' : 'bg-outline-variant'}`} aria-label={m.online ? 'Online' : 'Offline'} />
            </div>
            <div className="flex-1 min-w-0"><div className="font-semibold truncate">{m.name}</div><div className="text-xs text-on-surface-variant">{m.role}</div></div>
            <IconButton icon="chat_bubble" label={`Message ${m.name}`} onClick={() => snack(`Chat with ${m.name.split(' ')[0]} opened`)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
