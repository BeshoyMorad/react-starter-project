import { useEffect, useRef, useSyncExternalStore } from 'react';

// The connection flag, shared by every caller. `setOnline` is for code outside React (the
// offline flow in `@/router/offline`); components read it with `useNetwork()`.
let online = typeof navigator !== 'undefined' ? navigator.onLine : true;
const listeners = new Set<() => void>();

export const getIsOnline = (): boolean => online;

export function setOnline(value: boolean): void {
  if (online === value) return;
  online = value;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export interface UseNetworkOptions {
  /** Called when the browser goes offline, and once on mount if it already is. */
  onOffline?: () => void;
  /** Called when the browser comes back online. */
  onOnline?: () => void;
}

/**
 * Connection state and nothing else. What to do when the connection drops (show a page, a
 * banner, a toast) is up to the app: pass `onOffline` and `onOnline`. The starter's no-internet
 * page flow is in `@/router/offline`. Listens while the calling component is mounted.
 */
export const useNetwork = (options: UseNetworkOptions = {}) => {
  // The latest callbacks, so a new function each render does not re-attach the listeners.
  const callbacks = useRef(options);
  useEffect(() => {
    callbacks.current = options;
  });

  useEffect(() => {
    const goOffline = () => {
      setOnline(false);
      callbacks.current.onOffline?.();
    };
    const goOnline = () => {
      setOnline(true);
      callbacks.current.onOnline?.();
    };

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    if (!navigator.onLine) goOffline();

    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  const isOnline = useSyncExternalStore(subscribe, getIsOnline, () => true);
  return { isOnline };
};
