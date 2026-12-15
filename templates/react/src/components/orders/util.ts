import { useEffect, useState } from 'react';

/** "$1,234" / "$1,234.50" — fixed en-US so server and client agree. */
export const money = (v: number, d = 0) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
export const hashIndex = (str: string, n: number) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n; };

/** Toggle a class on <body> while `on` (e.g. `has-selection` hides the mobile FAB behind the bulk toolbar). */
export function useBodyClass(cls: string, on: boolean) {
  useEffect(() => {
    document.body.classList.toggle(cls, on);
    return () => document.body.classList.remove(cls);
  }, [cls, on]);
}

/** False on mount, true two frames later — lets width/height transitions grow from 0. Remount (key) to replay. */
export function useGrow() {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setGrown(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, []);
  return grown;
}
