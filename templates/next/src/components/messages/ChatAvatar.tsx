'use client';

import type { ComponentProps } from 'react';
import { Avatar } from '../ui';

/** Avatar with upper-case initials ("Growth squad" → GS), matching the vanilla template. */
export function ChatAvatar(p: ComponentProps<typeof Avatar>) {
  return <Avatar {...p} name={p.name.toUpperCase()} />;
}
