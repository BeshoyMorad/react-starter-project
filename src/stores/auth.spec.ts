import { describe, it, expect, vi, beforeEach } from 'vitest';
import { queryClient } from '@/config/queryClient';
import { paths } from '@/router/paths';
import { useAuthStore } from './auth';

const router = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('@/router', () => ({ default: router }));

// Characterization specs for the auth store. Note what is NOT here: real refresh and a real
// `isAuthenticated`. Both are stubs in the starter, and the specs pin them as stubs.

const initial = useAuthStore.getState();
const auth = () => useAuthStore.getState();

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState(initial, true);
    router.navigate.mockClear();
  });

  it('starts signed out', () => {
    expect(auth().accessToken).toBe('');
    expect(auth().refreshToken).toBe('');
    expect(auth().user).toBeNull();
  });

  it('login stores both tokens and the user, and persists them', async () => {
    await auth().login({ access_token: 'a', refresh_token: 'r', user: { id: 1 } });

    expect(auth().accessToken).toBe('a');
    expect(auth().refreshToken).toBe('r');
    expect(auth().user).toEqual({ id: 1 });
    expect(JSON.parse(localStorage.getItem('auth') ?? 'null').state).toEqual({
      accessToken: 'a',
      refreshToken: 'r',
      user: { id: 1 },
    });
  });

  it('clearAuth wipes the session, clears the query cache and goes to login', async () => {
    await auth().login({ access_token: 'a', refresh_token: 'r', user: { id: 1 } });
    const clear = vi.spyOn(queryClient, 'clear');

    auth().clearAuth();

    expect(auth().accessToken).toBe('');
    expect(auth().refreshToken).toBe('');
    expect(auth().user).toBeNull();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(paths.auth.login);
  });

  it('is always authenticated (stub: the starter does not derive it from the token yet)', () => {
    expect(auth().isAuthenticated).toBe(true);
  });

  it('getRefreshToken is a stub that leaves the tokens untouched', async () => {
    await auth().login({ access_token: 'a', refresh_token: 'r', user: null });

    await auth().getRefreshToken();

    expect(auth().accessToken).toBe('a');
    expect(auth().refreshToken).toBe('r');
  });
});
