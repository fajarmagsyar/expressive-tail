import { useEffect, useRef, useState, type RefObject } from 'react';
import { tween, SPRING_SLOW, setTheme } from 'expressivetail';
import { enter, type Keyframe } from './motion';

/** Close on outside click or Escape. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cb.current(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') cb.current(); };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open, ref]);
}

/** Spring count-up from the previous value to `value`. */
export function useCountUp(value: number, delay = 0) {
  const [shown, setShown] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    let cancel = () => {};
    const from = prev.current;
    const t = setTimeout(() => { cancel = tween(from, value, setShown, SPRING_SLOW); }, delay);
    prev.current = value;
    return () => { clearTimeout(t); cancel(); };
  }, [value, delay]);
  return shown;
}

/** Run the enter animation once on mount. */
export function useEnter<T extends Element>(index = 0, enabled = true, from?: Keyframe) {
  const ref = useRef<T>(null);
  useEffect(() => { if (enabled) enter(ref.current, index, from); }, []);
  return ref;
}

/** Dark-mode state synced with <html class="dark"> (set pre-paint by the inline script). */
export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains('dark'));
    read();
    // stay in sync when something else (e.g. Settings) changes the theme
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return { dark, toggle: () => setDark(setTheme(!document.documentElement.classList.contains('dark'))) };
}

/** Boolean persisted in localStorage (read after mount, SSR-safe). */
export function usePersistedFlag(key: string, initial = false) {
  const [v, setV] = useState(initial);
  useEffect(() => { try { const s = localStorage.getItem(key); if (s !== null) setV(s === '1'); } catch { /* ignore */ } }, [key]);
  const set = (next: boolean) => { setV(next); try { localStorage.setItem(key, next ? '1' : '0'); } catch { /* ignore */ } };
  return [v, set] as const;
}

/** True after the first client render — use for time/locale-dependent output. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
