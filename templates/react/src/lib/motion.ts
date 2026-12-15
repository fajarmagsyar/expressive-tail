import { reducedMotion } from 'expressivetail';

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export type Keyframe = Record<string, string | number>;
const DEFAULT_FROM: Keyframe = { opacity: 0, translate: '0 14px', scale: 0.96 };

/** Enter animation using the Bloom spring (Web Animations API). */
export function enter(el: Element | null, i = 0, from: Keyframe = DEFAULT_FROM) {
  if (!el || reducedMotion()) return;
  el.animate([from, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 520, easing: cssVar('--sp') || 'ease-out', delay: i * 35, fill: 'backwards' });
}

/** Exit animation; resolves when done. */
export function leave(el: Element): Promise<void> {
  const a = el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
  return a.finished.then(() => undefined);
}

export const springEasing = (name = '--sp') => cssVar(name);
