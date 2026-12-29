import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios, { type AxiosInstance } from 'axios';
import { act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/tests/setup';
import { paths } from '@/router/paths';
import { useAuthStore } from '@/stores/auth';
import { api as sharedApi } from './client';
import { setupApiInterceptors } from './interceptors';

const router = vi.hoisted(() => ({
  navigate: vi.fn(),
  state: { location: { pathname: '/dashboard', search: '' } },
}));

vi.mock('@/router', () => ({ default: router }));

vi.mock('@/utils/toast', () => ({
  notify: vi.fn(),
  info: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
}));

// Specs for the starter's default API interceptors: request headers and the response policy for
// 401, 403, 500, 419 and offline. Each test attaches them to a fresh Axios instance, so no
// refresh state leaks between tests. The interceptors are plain Axios interceptors: a project
// that wants different behavior replaces `interceptors.ts` and these specs with its own.

const PING = '*/ping';
const reply = (status: number, body: object = { message: 'x' }) =>
  server.use(http.get(PING, () => HttpResponse.json(body, { status })));

const initialAuth = useAuthStore.getState();
const auth = () => useAuthStore.getState();
const setAuth = (state: Partial<ReturnType<typeof auth>>) => useAuthStore.setState(state);

describe('api client', () => {
  let api: AxiosInstance;

  beforeEach(() => {
    api = axios.create({ baseURL: 'http://api.test' });
    setupApiInterceptors(api);
    localStorage.clear();
    useAuthStore.setState(initialAuth, true);
    router.navigate.mockClear();
  });

  describe('requests', () => {
    it('sends JSON headers and a device id, and no token when signed out', async () => {
      let headers!: Headers;
      server.use(
        http.get(PING, ({ request }) => {
          headers = request.headers;
          return HttpResponse.json({});
        })
      );

      await api.get('/ping');

      expect(headers.get('accept')).toBe('application/json');
      expect(headers.get('device-id')).toBeTruthy();
      expect(headers.get('authorization')).toBeNull();
    });

    it('adds the bearer token when the user has one', async () => {
      setAuth({ accessToken: 'abc' });
      let authorization: string | null = null;
      server.use(
        http.get(PING, ({ request }) => {
          authorization = request.headers.get('authorization');
          return HttpResponse.json({});
        })
      );

      await api.get('/ping');

      expect(authorization).toBe('Bearer abc');
    });
  });

  describe('error policy', () => {
    it('401 clears auth and sends the user to login', async () => {
      setAuth({ accessToken: 'abc' });
      reply(401);

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 401 } });

      expect(auth().accessToken).toBe('');
      expect(router.navigate).toHaveBeenCalledWith(paths.auth.login);
    });

    it('403 goes to the access-denied page', async () => {
      reply(403);

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 403 } });

      expect(router.navigate).toHaveBeenCalledWith(paths.errors.accessDenied);
    });

    it('500 goes to the server-error page', async () => {
      reply(500);

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 500 } });

      expect(router.navigate).toHaveBeenCalledWith(paths.errors.serverError);
    });

    it('other statuses reject without redirecting', async () => {
      reply(422, { message: 'Invalid' });

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 422 } });

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('a network failure while offline goes to the no-internet page', async () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
      server.use(http.get(PING, () => HttpResponse.error()));

      await expect(api.get('/ping')).rejects.toThrow();

      expect(router.navigate).toHaveBeenCalledWith(
        expect.stringContaining(paths.errors.noInternet)
      );
    });

    it('a network failure while online just rejects', async () => {
      server.use(http.get(PING, () => HttpResponse.error()));

      await expect(api.get('/ping')).rejects.toThrow();

      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('419 token refresh', () => {
    const serveUntilRefreshed = () => {
      let calls = 0;
      server.use(
        http.get(PING, ({ request }) => {
          calls++;
          return request.headers.get('authorization') === 'Bearer new'
            ? HttpResponse.json({ ok: true })
            : HttpResponse.json({ message: 'expired' }, { status: 419 });
        })
      );
      return () => calls;
    };

    it('refreshes the token and retries the request once', async () => {
      const calls = serveUntilRefreshed();
      const refresh = vi.fn(async () => {
        setAuth({ accessToken: 'new' });
      });
      setAuth({ getRefreshToken: refresh });

      const res = await api.get('/ping');

      expect(res.data).toEqual({ ok: true });
      expect(refresh).toHaveBeenCalledTimes(1);
      expect(calls()).toBe(2);
    });

    it('shares one refresh between concurrent 419 responses', async () => {
      serveUntilRefreshed();
      // Holds the refresh open until both responses have reached the client, however long they take.
      const { adapter } = api.defaults;
      const send = axios.getAdapter(adapter);
      let answered = 0;
      api.defaults.adapter = (config) => send(config).finally(() => answered++);
      const refresh = vi.fn(async () => {
        await vi.waitFor(() => expect(answered).toBe(2));
        await act(() => Promise.resolve());
        setAuth({ accessToken: 'new' });
      });
      setAuth({ getRefreshToken: refresh });

      const [a, b] = await Promise.all([api.get('/ping'), api.get('/ping')]);
      api.defaults.adapter = adapter;

      expect(a.data).toEqual({ ok: true });
      expect(b.data).toEqual({ ok: true });
      expect(refresh).toHaveBeenCalledTimes(1);
    });

    it('clears auth and rejects when there is no token after the refresh', async () => {
      serveUntilRefreshed();

      await expect(api.get('/ping')).rejects.toThrow('Refresh failed - no valid token');

      expect(router.navigate).toHaveBeenCalledWith(paths.auth.login);
    });

    // Known gap: the shipped `getRefreshToken` is a stub that changes nothing. A stale token
    // still counts as "refreshed", the retry fails with 419 again, and nobody is logged out.
    it('retries with the same stale token when the refresh changes nothing', async () => {
      setAuth({ accessToken: 'old' });
      serveUntilRefreshed();

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 419 } });

      expect(auth().accessToken).toBe('old');
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('does not retry a request that was already retried', async () => {
      server.use(http.get(PING, () => HttpResponse.json({ message: 'expired' }, { status: 419 })));
      const refresh = vi.fn(async () => {
        setAuth({ accessToken: 'new' });
      });
      setAuth({ getRefreshToken: refresh });

      await expect(api.get('/ping')).rejects.toMatchObject({ response: { status: 419 } });

      expect(refresh).toHaveBeenCalledTimes(1);
    });
  });
});

describe('shared client', () => {
  it('keeps the shared client to its defaults, with no policy until interceptors are attached', async () => {
    let headers!: Headers;
    server.use(
      http.get('*/plain', ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({});
      })
    );

    await sharedApi.get('/plain');

    expect(sharedApi.defaults.timeout).toBe(10000);
    expect(sharedApi.defaults.headers['X-Requested-With']).toBe('XMLHttpRequest');
    expect(headers.get('device-id')).toBeNull();
    expect(headers.get('authorization')).toBeNull();
  });
});
