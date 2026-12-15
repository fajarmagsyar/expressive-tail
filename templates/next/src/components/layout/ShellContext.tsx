'use client';

import { createContext, useContext } from 'react';

export interface Shell {
  /** Current pathname, e.g. "/orders". */
  path: string;
  /** Current query string params (read-only). */
  params: URLSearchParams;
  /** Navigate to a path (may include a query string). */
  navigate: (to: string) => void;
  /** Polite screen-reader announcement. */
  announce: (text: string) => void;
  /** Open the global "New report" dialog. */
  openReport: () => void;
  /** Live text of the top-bar search field. */
  query: string;
}
export const ShellContext = createContext<Shell>({
  path: '/', params: new URLSearchParams(), navigate: () => {}, announce: () => {}, openReport: () => {}, query: '',
});
/** Router-agnostic access to navigation + shell services. Works the same in React Router and Next.js. */
export const useShell = () => useContext(ShellContext);
