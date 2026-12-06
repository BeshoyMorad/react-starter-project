import { useCallback, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

// Keep in sync with `public/theme-init.js`, which applies the choice before the app loads.
const THEME_STORAGE_KEY = 'react-starter-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// Module-level singleton so every useDarkTheme() call shares the same choice
const listeners = new Set<() => void>();

function readChoice(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

let themeChoice: Theme | null = typeof window === 'undefined' ? null : readChoice();

function applyChoice(): void {
  // No document while rendering on a server; the browser applies the choice when it loads.
  if (typeof document === 'undefined') return;

  if (themeChoice) document.documentElement.setAttribute('data-theme', themeChoice);
  else document.documentElement.removeAttribute('data-theme');
}

/** Sets the theme everywhere: `null` follows the device again. */
export function setTheme(next: Theme | null): void {
  themeChoice = next;
  try {
    if (next) localStorage.setItem(THEME_STORAGE_KEY, next);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Storage blocked: the choice still applies until the page reloads.
  }
  applyChoice();
  listeners.forEach((listener) => listener());
}

const subscribeChoice = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const subscribePreferred = (listener: () => void) => {
  const query = window.matchMedia?.(DARK_QUERY);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
};

const getPreferredDark = () => window.matchMedia?.(DARK_QUERY).matches ?? false;

export interface UseDarkThemeReturn {
  theme: Theme | null;
  isDark: boolean;
  setTheme: (next: Theme | null) => void;
  setDark: (dark: boolean) => void;
  toggleDark: () => void;
}

/**
 * Light / dark theme hook.
 * - `theme`: The user's explicit theme choice ('light' | 'dark' | null). null means follow the device.
 * - `isDark`: Whether the current applied mode is dark.
 * - `toggleDark`: Switches between light and dark modes (reversing current effective theme).
 */
export const useDarkTheme = (): UseDarkThemeReturn => {
  const theme = useSyncExternalStore(
    subscribeChoice,
    () => themeChoice,
    () => null
  );
  const preferredDark = useSyncExternalStore(subscribePreferred, getPreferredDark, () => false);
  const isDark = theme ? theme === 'dark' : preferredDark;

  const setDark = useCallback((dark: boolean) => setTheme(dark ? 'dark' : 'light'), []);
  const toggleDark = useCallback(() => setTheme(isDark ? 'light' : 'dark'), [isDark]);

  return { theme, isDark, setTheme, setDark, toggleDark };
};
