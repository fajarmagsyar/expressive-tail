import { TONE as BASE } from '../ui';

export type Tone4 = 'primary' | 'secondary' | 'tertiary' | 'error';

/** Container / ink / strong colour roles per tone (the shared TONE plus `error`). */
export const TONE: Record<Tone4, { fill: string; ink: string; strong: string }> = {
  ...BASE,
  error: { fill: 'var(--md-error-container)', ink: 'var(--md-on-error-container)', strong: 'var(--md-error)' },
};
