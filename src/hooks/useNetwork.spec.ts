import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { getIsOnline, setOnline, useNetwork, type UseNetworkOptions } from './useNetwork';

// `useNetwork` is connection state and listeners, nothing about routes. What happens when the
// connection drops is the app's call, passed in as callbacks.

const mountNetwork = (options?: UseNetworkOptions) => renderHook(() => useNetwork(options));

describe('useNetwork', () => {
  beforeEach(() => {
    setOnline(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes the shared isOnline flag and re-renders when it changes', () => {
    const { result } = mountNetwork();
    expect(result.current.isOnline).toBe(true);

    act(() => setOnline(false));

    expect(result.current.isOnline).toBe(false);
  });

  it('flips isOnline and calls the callbacks when the browser changes state', () => {
    const onOffline = vi.fn();
    const onOnline = vi.fn();
    mountNetwork({ onOffline, onOnline });

    act(() => void window.dispatchEvent(new Event('offline')));
    expect(getIsOnline()).toBe(false);
    expect(onOffline).toHaveBeenCalledTimes(1);

    act(() => void window.dispatchEvent(new Event('online')));
    expect(getIsOnline()).toBe(true);
    expect(onOnline).toHaveBeenCalledTimes(1);
  });

  it('works without callbacks', () => {
    mountNetwork();

    act(() => void window.dispatchEvent(new Event('offline')));

    expect(getIsOnline()).toBe(false);
  });

  it('treats a browser that is already offline as offline on mount', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const onOffline = vi.fn();

    mountNetwork({ onOffline });

    expect(getIsOnline()).toBe(false);
    expect(onOffline).toHaveBeenCalledTimes(1);
  });

  it('calls the latest callbacks without listening twice', () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = renderHook((options: UseNetworkOptions) => useNetwork(options), {
      initialProps: { onOffline: first },
    });
    rerender({ onOffline: latest });

    act(() => void window.dispatchEvent(new Event('offline')));

    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
  });

  it('stops listening when the component unmounts', () => {
    const onOffline = vi.fn();
    const { unmount } = mountNetwork({ onOffline });

    unmount();
    window.dispatchEvent(new Event('offline'));

    expect(onOffline).not.toHaveBeenCalled();
    expect(getIsOnline()).toBe(true);
  });
});
