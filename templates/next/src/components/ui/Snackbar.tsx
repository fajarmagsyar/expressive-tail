'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

type Show = (text: string, actionLabel?: string, onAction?: () => void) => void;
const Ctx = createContext<Show>(() => {});

/** Provides `useSnackbar()` and renders the single snackbar. */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ open: false, text: '', action: 'OK' });
  const onAction = useRef<(() => void) | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback<Show>((text, action = 'OK', cb) => {
    onAction.current = cb;
    setState({ open: true, text, action });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(s => ({ ...s, open: false })), cb ? 5000 : 3200);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className={`snack${state.open ? ' show' : ''}`} role="status">
        <span>{state.text}</span>
        <button type="button" onClick={() => { setState(s => ({ ...s, open: false })); onAction.current?.(); }}>{state.action}</button>
      </div>
    </Ctx.Provider>
  );
}

export const useSnackbar = () => useContext(Ctx);
