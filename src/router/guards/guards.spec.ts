import { describe, it, expect } from 'vitest';
import type { LoaderFunctionArgs } from 'react-router';
// The store first: it imports the router, which reads the guards.
import { useAuthStore } from '@/stores/auth';
import { paths } from '@/router/paths';
import { authGuard, guestGuard } from '.';

const at = (url: string) => ({ request: new Request(url) }) as LoaderFunctionArgs;
const location = (result: Response | null) => result?.headers.get('Location');

// `isAuthenticated` is a stub that is always true until there is a backend: set it by hand.
const signIn = (value: boolean) => useAuthStore.setState({ isAuthenticated: value });

describe('authGuard', () => {
  it('lets a signed-in user through', () => {
    signIn(true);

    expect(authGuard(at('http://app.test/reports'))).toBeNull();
  });

  it('sends a signed-out user to login and remembers the address', () => {
    signIn(false);

    expect(location(authGuard(at('http://app.test/reports?page=2')))).toBe(paths.auth.login);
    expect(sessionStorage.getItem('redirect_url')).toBe('/reports?page=2');
  });
});

describe('guestGuard', () => {
  it('lets a signed-out user through', () => {
    signIn(false);

    expect(guestGuard()).toBeNull();
  });

  it('sends a signed-in user home', () => {
    signIn(true);

    expect(location(guestGuard())).toBe(paths.dashboard.root);
  });
});
