'use client';

import type { Ref } from 'react';
import { sharedMedia, type Conversation } from '../../data/messages';
import { Button, Icon, IconButton, Switch, useSnackbar } from '../ui';
import { ChatAvatar } from './ChatAvatar';
import { Art } from './Art';

/** Right pane (xl) / floating panel (smaller): contact details, shared media, notifications. */
export function ContactInfo({ c, onClose, closeRef }: { c: Conversation; onClose: () => void; closeRef: Ref<HTMLButtonElement> }) {
  const snack = useSnackbar();
  return (
    <aside className="msg-info card bg-surface-container-low min-h-0 overflow-y-auto" aria-label="Contact details">
      <div className="p-6 flex flex-col items-center text-center">
        <IconButton ref={closeRef} icon="close" label="Close details" className="self-end xl:hidden" data-tip="Close" onClick={onClose} />
        <ChatAvatar name={c.name} shape={c.shape} tone={c.tone} className="w-28 h-28" />
        <h2 className="headline text-2xl mt-4">{c.name}</h2>
        <p className="text-sm text-on-surface-variant mt-1">{c.role}{c.group ? '' : ` · ${c.location}`}</p>
        <div className="sgroup w-full mt-5">
          <Button variant="tonal" onClick={() => snack(`Calling ${c.name}…`)}><Icon name="call" /><span className="sr-only">Call</span></Button>
          <Button variant="tonal" onClick={() => snack('Starting video…')}><Icon name="videocam" /><span className="sr-only">Video</span></Button>
          <Button variant="tonal" onClick={() => snack('Conversation pinned')}><Icon name="push_pin" /><span className="sr-only">Pin</span></Button>
        </div>
      </div>
      <div className="px-6 pb-6 flex flex-col gap-6">
        {!c.group && (
          <dl className="xlist text-sm">
            <div className="bg-surface-container px-4 py-3"><dt className="text-xs text-on-surface-variant">Email</dt><dd className="font-medium truncate">{c.email}</dd></div>
            <div className="bg-surface-container px-4 py-3"><dt className="text-xs text-on-surface-variant">Phone</dt><dd className="font-medium">{c.phone}</dd></div>
          </dl>
        )}
        <div>
          <h3 className="label-caps mb-3">Shared media</h3>
          <div className="grid grid-cols-3 gap-2">
            {sharedMedia.map((a, i) => (
              <button key={i} type="button" className="aspect-square rounded-md bg-surface-container grid place-items-center p-1.5 sl" aria-label={`Shared image ${i + 1}`} onClick={() => snack(`Opening image ${i + 1}`)}>
                <Art art={a} className="w-full h-full hover-twist" />
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div><div className="font-semibold">Notifications</div><div className="text-xs text-on-surface-variant">Mentions and direct messages</div></div>
          <Switch key={c.id} defaultChecked aria-label="Notifications for this conversation" />
        </div>
        <Button variant="outlined" className="text-error!" icon="archive" onClick={() => snack('Conversation archived')}>Archive conversation</Button>
      </div>
    </aside>
  );
}
