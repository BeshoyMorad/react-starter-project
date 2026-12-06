import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import type { LoaderFunctionArgs } from 'react-router';
import i18n, { setupI18n } from '@/locales';
import { getIsOnline, setOnline } from '@/hooks/useNetwork';
import { warn } from '@/utils/toast';
import { handleOffline, handleOnline, tryAgain } from './offline';
import { offlineGuard } from './guards';
import { paths } from './paths';

const router = vi.hoisted(() => ({
  navigate: vi.fn(),
  state: { location: { pathname: '/orders', search: '?page=2' } },
}));

vi.mock('@/router', () => ({ default: router }));

vi.mock('@/utils/toast', () => ({ warn: vi.fn(), setToastLabels: vi.fn() }));

beforeAll(async () => {
  await setupI18n();
  await i18n.changeLanguage('en');
});

// The starter's offline page flow. It keeps only what the flow needs: the `?redirect=` query
// carries the page to return to, so nothing is stored.

const setLocation = (pathname: string, search = '') => {
  router.state.location = { pathname, search };
};
const noInternet = (redirect: string) =>
  `${paths.errors.noInternet}?${new URLSearchParams({ redirect })}`;

describe('offline flow', () => {
  beforeEach(() => {
    router.navigate.mockClear();
    vi.mocked(warn).mockClear();
    setOnline(true);
    setLocation('/orders', '?page=2');
  });

  describe('handleOffline', () => {
    it('marks the app offline and redirects to no-internet with the current page in the query', () => {
      handleOffline();

      expect(getIsOnline()).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(noInternet('/orders?page=2'));
    });

    it('uses an explicit target when given one', () => {
      handleOffline('/custom');

      expect(router.navigate).toHaveBeenCalledWith(noInternet('/custom'));
    });

    it('does not redirect again when already on the no-internet page', () => {
      setLocation(paths.errors.noInternet);

      handleOffline();

      expect(getIsOnline()).toBe(false);
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('handleOnline', () => {
    it('only flips the flag when the user is not on the no-internet page', () => {
      setOnline(false);

      handleOnline();

      expect(getIsOnline()).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('returns to the page in the redirect query', () => {
      setLocation(paths.errors.noInternet, '?redirect=%2Forders');

      handleOnline();

      expect(router.navigate).toHaveBeenCalledWith('/orders');
    });

    it('falls back to the dashboard when there is no redirect', () => {
      setLocation(paths.errors.noInternet);

      handleOnline();

      expect(router.navigate).toHaveBeenCalledWith(paths.dashboard.root);
    });
  });

  describe('tryAgain', () => {
    it('goes back online when the browser is online', () => {
      setOnline(false);

      tryAgain();

      expect(getIsOnline()).toBe(true);
      expect(warn).not.toHaveBeenCalled();
    });

    it('warns when the browser is still offline', () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValueOnce(false);

      tryAgain();

      expect(warn).toHaveBeenCalledWith('You are still offline. Please check your connection.');
    });
  });

  describe('offlineGuard', () => {
    const navigateTo = (url: string) =>
      offlineGuard({ request: new Request(`http://app.test${url}`) } as LoaderFunctionArgs);

    it('lets a navigation through while online', () => {
      expect(navigateTo('/orders')).toBeNull();
    });

    it('sends a navigation made offline to the no-internet page, keeping the target', () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValueOnce(false);

      const response = navigateTo('/orders?page=2');

      expect(response?.headers.get('Location')).toBe(noInternet('/orders?page=2'));
      expect(getIsOnline()).toBe(false);
    });
  });
});
