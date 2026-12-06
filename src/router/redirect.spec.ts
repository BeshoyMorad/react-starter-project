import { describe, it, expect, vi, beforeEach } from 'vitest';
import { paths } from '@/router/paths';
import { handleRedirect, saveRedirectUrl } from './redirect';

const router = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('@/router', () => ({ default: router }));

// Where the app sends the user after login: the page they were heading to, or a fallback.

describe('auth redirect', () => {
  beforeEach(() => {
    sessionStorage.clear();
    router.navigate.mockClear();
  });

  it('sends the user to the saved url after login, once', () => {
    saveRedirectUrl('/orders?page=2');

    handleRedirect();
    handleRedirect();

    expect(router.navigate).toHaveBeenNthCalledWith(1, '/orders?page=2');
    expect(router.navigate).toHaveBeenNthCalledWith(2, paths.dashboard.root);
  });

  it('goes to the dashboard when nothing was saved', () => {
    handleRedirect();

    expect(router.navigate).toHaveBeenCalledWith(paths.dashboard.root);
  });

  it('goes to a custom fallback path', () => {
    handleRedirect('/starter');

    expect(router.navigate).toHaveBeenCalledWith('/starter');
  });

  it('prefers the saved url over the fallback', () => {
    saveRedirectUrl('/orders');

    handleRedirect('/starter');

    expect(router.navigate).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith('/orders');
  });

  it('ignores an empty url', () => {
    saveRedirectUrl('');
    handleRedirect();

    expect(router.navigate).toHaveBeenCalledWith(paths.dashboard.root);
  });

  it('survives a page reload: the saved url lives in session storage', () => {
    saveRedirectUrl('/orders');

    expect(sessionStorage.getItem('redirect_url')).toBe('/orders');
  });
});
