import router from '@/router';
import { paths } from './paths';

const REDIRECT_URL_KEY = 'redirect_url';

// Remember where an unauthenticated user was heading, and send them there after login.
// `saveRedirectUrl` is called by the auth guard; `handleRedirect` by the login flow.

export const saveRedirectUrl = (url: string) => {
  if (!url) return;
  try {
    sessionStorage.setItem(REDIRECT_URL_KEY, url);
  } catch {
    // Storage blocked: the user lands on the fallback page instead.
  }
};

export const handleRedirect = (fallbackPath: string = paths.dashboard.root) => {
  let url: string | null = null;
  try {
    url = sessionStorage.getItem(REDIRECT_URL_KEY);
    sessionStorage.removeItem(REDIRECT_URL_KEY);
  } catch {
    // Storage blocked: nothing was saved.
  }
  void router.navigate(url ?? fallbackPath);
};
