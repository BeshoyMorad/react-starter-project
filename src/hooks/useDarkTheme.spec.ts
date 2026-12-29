import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

// A server render has no `document`. Importing the hook there must not throw.

afterEach(() => {
  // Before setup's own teardown, which needs `document` back.
  vi.unstubAllGlobals();
  vi.resetModules();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('useDarkTheme', () => {
  it('loads where there is no document (server rendering)', async () => {
    vi.resetModules();
    vi.stubGlobal('document', undefined);

    await expect(import('./useDarkTheme')).resolves.toHaveProperty('useDarkTheme');
  });

  it('writes the chosen theme on the page and removes it when the choice is cleared', async () => {
    const { useDarkTheme } = await import('./useDarkTheme');
    const { result } = renderHook(() => useDarkTheme());

    act(() => result.current.setTheme('dark'));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(result.current.isDark).toBe(true);

    act(() => result.current.toggleDark());
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(result.current.isDark).toBe(false);

    act(() => result.current.setTheme(null));
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('shares one choice between every caller and keeps it across reloads', async () => {
    const { useDarkTheme } = await import('./useDarkTheme');
    const first = renderHook(() => useDarkTheme());
    const second = renderHook(() => useDarkTheme());

    act(() => first.result.current.setDark(true));

    expect(second.result.current.theme).toBe('dark');
    expect(localStorage.getItem('react-starter-theme')).toBe('dark');
  });
});
